import type { Question } from "./types";

export const cssQuestions: Question[] = [

  // ── Box Model ─────────────────────────────────────────────────────────────

  {
    id: "C001",
    file: "css",
    tier: "surface",
    topic: "Box Model",
    question: "What is the CSS box model?",
    answer: "Every HTML element is a rectangular box made of four areas: content (innermost), padding (space between content and border), border, and margin (space outside the border). `width`/`height` by default apply to the content area only (`box-sizing: content-box`). `box-sizing: border-box` makes `width`/`height` include padding and border — the near-universal modern default.",
    quickAnswer: "Content + padding + border + margin. `border-box` makes width include padding+border. Use it everywhere.",
    example: `/* Default: content-box */
.box {
  width: 200px;
  padding: 20px;
  border: 2px solid black;
  /* rendered width = 200 + 40 + 4 = 244px */
}

/* border-box: width IS the visual box size */
*, *::before, *::after {
  box-sizing: border-box;
}
.box {
  width: 200px;
  padding: 20px;
  border: 2px solid black;
  /* rendered width = 200px exactly */
  /* content area = 200 - 40 - 4 = 156px */
}`,
    output: `/* content-box: width = 200, total = 244px ← surprises */
/* border-box: width = 200, content = 156px ← predictable */
/* margin: never included in width (both modes) */`,
    explanation: "`box-sizing: border-box` was popularized by Paul Irish in 2012 and is now the universal reset. Every major CSS framework (Tailwind, Bootstrap) applies it globally. Without it, adding padding or border to an element with a set width forces a layout recalculation. Margin always collapses vertically between adjacent block elements — padding and border never collapse.",
    pitfall: "Margin collapse: adjacent vertical margins merge to the larger value, not sum. `margin-bottom: 20px` + `margin-top: 30px` = 30px gap, not 50px. Only vertical margins collapse, never horizontal, never inside flex/grid containers.",
    interviewerExpectation: {
      junior: "Name the four areas, know content-box vs border-box.",
      mid: "Explain why border-box is preferred, describe margin collapse.",
      senior: "Explain margin collapse edge cases (parent-child, empty elements), outline vs border difference, how overflow interacts with box model.",
    },
    realWorldUse: "Universal `* { box-sizing: border-box }` reset in every project. Required for predictable layouts.",
    estimatedTime: "2 min",
    interviewFrequency: "Very High",
    tags: ["box-model", "box-sizing", "margin", "padding", "border"],
    followUp: ["What is margin collapse?", "What is the difference between `outline` and `border`?"],
    related: ["C002", "C003"],
  },

  {
    id: "C002",
    file: "css",
    tier: "surface",
    topic: "Box Model",
    question: "What is the difference between `margin` and `padding`?",
    answer: "`padding` is space inside the element — between content and border. It takes the element's background color. Clicking in the padding area triggers click events. `margin` is space outside the element — between the border and surrounding elements. Transparent always. Cannot be clicked. Margins collapse vertically; padding never collapses.",
    quickAnswer: "Padding = inside (background fills it, clickable). Margin = outside (transparent, collapses vertically).",
    example: `button {
  padding: 12px 24px;   /* space inside — button grows, background fills */
  margin: 8px;          /* space outside — gap from siblings */
  background: blue;
  color: white;
}

/* Clicking 12px from text edge: still inside button (padding) */
/* Clicking 8px outside button border: outside (margin area) */

/* Collapse example */
.card { margin-bottom: 24px; }
.card + .card { margin-top: 16px; }
/* Gap between cards: 24px (not 40px) — larger margin wins */`,
    output: `/* padding: adds to clickable/hoverable area of element */
/* margin: auto centers block elements with known width */
/* margin: 0 auto — classic horizontal centering trick */`,
    explanation: "`margin: auto` on a block element distributes available space equally on both sides, centering it. This only works horizontally — `margin: auto` vertically has no effect unless in flexbox/grid (`align-self: auto` equivalent). Negative margins are valid and widely used — negative `margin-top` pulls elements up, negative `margin-left` shifts them left.",
    pitfall: "Setting `margin: auto` on an inline element has no effect. Setting `padding` on a `<table>` element doesn't work — use `border-collapse` and `td padding` instead.",
    interviewerExpectation: {
      junior: "Know which is inside vs outside, that backgrounds fill padding.",
      mid: "Explain margin collapse, `margin: auto` centering, negative margins.",
      senior: "Discuss margin collapse edge cases, padding in flex/grid vs block context, `margin-inline` / `margin-block` logical properties.",
    },
    realWorldUse: "Button sizing, card spacing, centering layouts. One of the most common interview topics.",
    estimatedTime: "2 min",
    interviewFrequency: "Very High",
    tags: ["margin", "padding", "box-model", "spacing"],
    followUp: ["How do you center a div horizontally?", "What are logical CSS properties?"],
    related: ["C001"],
  },

  // ── Specificity & Cascade ─────────────────────────────────────────────────

  {
    id: "C003",
    file: "css",
    tier: "surface",
    topic: "Specificity & Cascade",
    question: "How does CSS specificity work?",
    answer: "Specificity determines which CSS rule wins when multiple rules target the same element and property. Calculated as a 3-part score: (A, B, C) — A = id selectors, B = class/attribute/pseudo-class selectors, C = type/pseudo-element selectors. Higher A beats any B or C score. Inline styles beat all. `!important` overrides everything except another `!important` with higher specificity. Source order is the tiebreaker.",
    quickAnswer: "ID (1,0,0) > class/attr/pseudo-class (0,1,0) > type/pseudo-element (0,0,1). Inline > stylesheet. `!important` nuclear option.",
    example: `/* Specificity scores */
div              /* (0,0,1) */
.card            /* (0,1,0) */
div.card         /* (0,1,1) */
#header          /* (1,0,0) */
#header .nav a   /* (1,1,1) */

/* Which color wins? */
p { color: blue; }              /* (0,0,1) */
.text { color: red; }           /* (0,1,0) */
#main p { color: green; }       /* (1,0,1) */

/* Answer: green — #main p wins due to id */

/* !important overrides all (even inline) */
p { color: blue !important; }   /* wins over inline style */`,
    output: `/* p: green (id selector beats class and type) */
/* Exception: <p style="color: purple"> → purple (inline > stylesheet) */
/* With !important: p gets blue regardless of inline style */`,
    explanation: "Specificity is not decimal — (0,1,0) is not '10', it's a tuple. A thousand class selectors (0,1000,0) still loses to a single id selector (1,0,0). `!important` creates a separate specificity layer — two `!important` declarations are compared by their normal specificity. Universal selector `*`, combinators (`>`, `+`, `~`), and `:where()` contribute 0 specificity.",
    pitfall: "Using `!important` to fix specificity battles creates a specificity arms race. The fix is to lower the conflicting selector's specificity. `:is()` and `:not()` take the specificity of their most specific argument. `:where()` always has 0 specificity — useful for resets.",
    interviewerExpectation: {
      junior: "Know id > class > type, what inline style does.",
      mid: "Calculate specificity for compound selectors, explain `!important` cost.",
      senior: "Discuss CSS layers (`@layer`), `:where()` for zero-specificity resets, CSS Modules as specificity solution.",
    },
    realWorldUse: "Debugging style conflicts. Architecture decisions: why Tailwind/CSS Modules/BEM avoid high specificity by design.",
    estimatedTime: "3 min",
    interviewFrequency: "Very High",
    tags: ["specificity", "cascade", "selectors", "!important"],
    followUp: ["What does `@layer` do?", "How does `:where()` differ from `:is()`?"],
    related: ["C004"],
  },

  {
    id: "C004",
    file: "css",
    tier: "midground",
    topic: "Specificity & Cascade",
    question: "What is the CSS cascade and what factors determine which style wins?",
    answer: "The cascade is the algorithm that resolves conflicting CSS declarations. Priority order (highest to lowest): 1) `!important` + origin (user agent, author, user) 2) CSS `@layer` order 3) Specificity 4) Source order. A declaration wins only if all higher-priority criteria are equal. CSS Cascade Layers (`@layer`) let you explicitly control the priority order independent of specificity.",
    quickAnswer: "Priority: `!important` → origin → `@layer` → specificity → source order. `@layer` makes specificity less relevant for library vs app styles.",
    example: `/* @layer: author controls priority order */
@layer reset, base, components, utilities;

@layer reset {
  * { margin: 0; padding: 0; }
}

@layer components {
  .btn { padding: 12px 24px; color: blue; }
}

@layer utilities {
  .mt-4 { margin-top: 16px; }
  /* utilities layer declared last → wins over components */
  /* .mt-4 beats .btn's margin even if .btn has higher specificity */
}

/* Unlayered styles beat ALL layers */
.override { color: red; }`,
    output: `/* Layer priority: utilities > components > base > reset */
/* .btn color: blue (components layer) */
/* If .btn also had .mt-4: margin-top from utilities wins over components */
/* Unlayered .override: beats all layers regardless of specificity */`,
    explanation: "Before `@layer`, specificity was the only tool to override library styles. Now you can put library code in a low-priority layer and your app code in a higher one — your simple class beats the library's complex selector without fighting specificity. Tailwind v4 uses `@layer` internally. The cascade also includes inheritance — properties like `color` and `font-size` inherit from parents unless overridden.",
    pitfall: "Styles outside any `@layer` (unlayered) always beat layered styles, even if the layered rule has higher specificity. Put all imported library CSS in a layer.",
    interviewerExpectation: {
      junior: "Know specificity and source order as tiebreakers.",
      mid: "Explain all four cascade factors, including origin.",
      senior: "Use `@layer` to architect stylesheet priority, explain unlayered vs layered precedence.",
    },
    realWorldUse: "Large-scale CSS architecture. Tailwind v4, design systems, third-party CSS integration.",
    estimatedTime: "3–4 min",
    interviewFrequency: "Medium",
    tags: ["cascade", "@layer", "specificity", "inheritance", "CSS-architecture"],
    followUp: ["What properties are inherited by default?", "What does `all: unset` do?"],
    related: ["C003"],
  },

  // ── Flexbox ───────────────────────────────────────────────────────────────

  {
    id: "C005",
    file: "css",
    tier: "surface",
    topic: "Flexbox",
    question: "How does Flexbox work? What are the core concepts?",
    answer: "Flexbox is a 1D layout model. Setting `display: flex` on a container makes direct children 'flex items'. Main axis (default: horizontal) controlled by `justify-content`. Cross axis (default: vertical) controlled by `align-items`. Key properties: `flex-direction` (row/column), `flex-wrap`, `gap`, `justify-content` (main axis distribution), `align-items` (cross axis alignment per line), `align-content` (cross axis when wrapped).",
    quickAnswer: "1D layout. Container: `justify-content` (main axis), `align-items` (cross axis). Items: `flex`, `align-self`, `order`.",
    example: `/* Center anything — the flexbox killer use case */
.center {
  display: flex;
  justify-content: center;
  align-items: center;
}

/* Navigation bar */
.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

/* Push last item to far end */
.nav-item:last-child {
  margin-left: auto; /* flex auto margin trick */
}

/* Card row that wraps */
.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}
.card { flex: 1 1 280px; } /* grow, shrink, basis */`,
    output: `/* justify-content: flex-start | flex-end | center | space-between | space-around | space-evenly */
/* align-items: stretch (default) | center | flex-start | flex-end | baseline */
/* flex: 1 1 280px → grow=1, shrink=1, basis=280px */`,
    explanation: "`flex: 1` is shorthand for `flex: 1 1 0%` — grow to fill, shrink if needed, start from 0 basis (distributes all space equally). `flex: auto` = `1 1 auto` (distributes extra space proportionally). `flex-grow` only distributes free space after `flex-basis` is accounted for. `align-self` overrides `align-items` for a single item. Auto margins in flex containers consume all available space on that axis, pushing siblings apart.",
    pitfall: "`align-content` only has effect when `flex-wrap: wrap` and there are multiple lines. Single-line flex: `align-content` is ignored.",
    interviewerExpectation: {
      junior: "Know main/cross axis, `justify-content`, `align-items`.",
      mid: "Use `flex` shorthand correctly, explain `gap` vs margin, auto margin trick.",
      senior: "Explain `flex-basis` vs `width`, `flex-grow` free-space calculation, accessibility order vs `order` property.",
    },
    realWorldUse: "Navigation bars, centering, card rows, form control alignment. The most-used layout tool.",
    estimatedTime: "3 min",
    interviewFrequency: "Very High",
    tags: ["flexbox", "layout", "justify-content", "align-items", "flex"],
    followUp: ["What is the difference between `align-items` and `align-content`?", "What does `flex: 1` mean?"],
    related: ["C006"],
  },

  {
    id: "C006",
    file: "css",
    tier: "surface",
    topic: "Flexbox",
    question: "What is the difference between `flex-grow`, `flex-shrink`, and `flex-basis`?",
    answer: "`flex-basis` sets the initial main-axis size before free space is distributed (similar to `width` in row direction). `flex-grow` defines how much of the remaining free space an item gets (proportional ratios). `flex-shrink` defines how much an item shrinks when there's not enough space. `flex: 1` = `1 1 0%`. `flex: auto` = `1 1 auto`. `flex: none` = `0 0 auto` (fixed size).",
    quickAnswer: "`basis` = starting size. `grow` = expand ratio for free space. `shrink` = contract ratio when overflowing. `flex: 1` distributes space equally.",
    example: `/* Three siblings, flex: 1 each → equal width */
.col { flex: 1; }  /* 1 1 0% — all start at 0, grow equally */

/* Weighted distribution */
.sidebar { flex: 1; }  /* gets 1/4 of space */
.main    { flex: 3; }  /* gets 3/4 of space */

/* Fixed sidebar, flexible main */
.sidebar { flex: 0 0 240px; }   /* never grow or shrink */
.main    { flex: 1; }            /* takes remaining space */

/* flex-shrink in action */
.container { width: 300px; display: flex; }
.box { flex-basis: 200px; } /* two boxes = 400px > 300px container */
/* flex-shrink: 1 (default) → each box shrinks to 150px */
/* flex-shrink: 0 → boxes overflow container */`,
    output: `/* flex: 1 → basis=0%, so ALL space is "free" → equal distribution */
/* flex: auto → basis=content-width, only EXTRA space distributed unequally */
/* flex-shrink: sum of (shrink × basis) used to calculate proportional shrink */`,
    explanation: "The critical difference between `flex: 1` and `flex: auto`: with basis `0%`, all space is considered free space and distributed by grow ratio — so items end up equal regardless of content. With basis `auto`, items first claim their content size, then remaining space is distributed. This is why `flex: 1` on all children gives equal columns, but `flex: auto` gives columns proportional to content.",
    pitfall: "Using `flex: 1` on items with `min-width: auto` (the default) can prevent shrinking below content width. Set `min-width: 0` on flex items when you need them to shrink below their content size.",
    interviewerExpectation: {
      junior: "Know the three properties exist, that `flex: 1` = equal distribution.",
      mid: "Explain basis 0% vs auto, use flex shorthand for fixed+flexible layouts.",
      senior: "Explain free-space algorithm, `min-width: 0` gotcha, difference in behavior between row and column flex.",
    },
    realWorldUse: "Two-column layouts (fixed sidebar + flexible main). Equal-width nav items. Responsive card grids.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["flexbox", "flex-grow", "flex-shrink", "flex-basis", "flex"],
    followUp: ["Why does `min-width: 0` fix flex overflow issues?", "What's the difference between `flex: 1` and `flex: auto`?"],
    related: ["C005"],
  },

  // ── CSS Grid ──────────────────────────────────────────────────────────────

  {
    id: "C007",
    file: "css",
    tier: "surface",
    topic: "CSS Grid",
    question: "How does CSS Grid work and when should you use it over Flexbox?",
    answer: "CSS Grid is a 2D layout system — rows and columns simultaneously. Flexbox is 1D — either rows or columns. Use Grid when you need to control layout in both dimensions (page layout, image galleries, complex dashboards). Use Flexbox when aligning items along a single axis (navigation, button groups, card content). They complement each other — Grid for macro layout, Flexbox for micro alignment within cells.",
    quickAnswer: "Grid = 2D (rows + columns). Flexbox = 1D (row OR column). Grid for page layout, Flexbox for component-level alignment.",
    example: `/* Page layout: classic Holy Grail */
.layout {
  display: grid;
  grid-template-columns: 240px 1fr 200px;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "header header header"
    "sidebar main aside"
    "footer footer footer";
  min-height: 100vh;
}
.header  { grid-area: header; }
.sidebar { grid-area: sidebar; }
.main    { grid-area: main; }
.aside   { grid-area: aside; }
.footer  { grid-area: footer; }

/* Auto-fill responsive grid — no media queries needed */
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}`,
    output: `/* layout: header spans all 3 columns, footer spans all 3 */
/* gallery: fits as many 200px+ columns as viewport allows, auto-wraps */
/* resize viewport → column count changes automatically */`,
    explanation: "Grid named areas (`grid-template-areas`) make layout intent readable. `repeat(auto-fill, minmax(200px, 1fr))` is the most powerful responsive pattern — no media queries, items reflow as viewport changes. `auto-fit` collapses empty tracks; `auto-fill` keeps them. `fr` unit divides available space after fixed tracks are placed. Grid items can overlap using the same grid-area or explicit line placement.",
    pitfall: "`auto-fill` vs `auto-fit`: both fill the container with as many tracks as fit, but `auto-fit` collapses empty tracks so items stretch to fill — `auto-fill` preserves empty tracks as-is. Use `auto-fit` for a few items that should stretch, `auto-fill` when empty slots should stay.",
    interviewerExpectation: {
      junior: "Know Grid is 2D, name `grid-template-columns`.",
      mid: "Build Holy Grail layout, use `minmax` and `fr` units, named areas.",
      senior: "Explain `auto-fill` vs `auto-fit`, subgrid, implicit vs explicit grid, `grid-auto-flow: dense`.",
    },
    realWorldUse: "Page layouts, image galleries, dashboards. Tailwind `grid-cols-*` classes generate CSS Grid. Next.js App Router layouts benefit from Grid.",
    estimatedTime: "3 min",
    interviewFrequency: "Very High",
    tags: ["CSS-grid", "layout", "grid-template", "fr", "auto-fill"],
    followUp: ["What is `subgrid`?", "What is the difference between `auto-fill` and `auto-fit`?"],
    related: ["C005", "C008"],
  },

  {
    id: "C008",
    file: "css",
    tier: "midground",
    topic: "CSS Grid",
    question: "What are `fr` units and how does `minmax()` work?",
    answer: "`fr` (fraction unit) represents a fraction of the available free space in the grid container — after fixed/auto tracks are sized. `minmax(min, max)` sets a track size range. `minmax(0, 1fr)` means 'at least 0, at most 1fr of free space'. `minmax(200px, 1fr)` means 'at least 200px, grow to fill if more space available'. Used in `repeat(auto-fill, minmax(200px, 1fr))` for responsive grids.",
    quickAnswer: "`fr` = fraction of leftover space. `minmax(min, max)` = track size range. `1fr` tracks split remaining space equally.",
    example: `/* Three equal columns */
.grid { grid-template-columns: 1fr 1fr 1fr; }
/* OR */
.grid { grid-template-columns: repeat(3, 1fr); }

/* Fixed + flexible */
.grid { grid-template-columns: 300px 1fr; }
/* sidebar: 300px fixed; main: rest of container */

/* minmax: minimum 100px, maximum 1fr */
.grid { grid-template-columns: repeat(3, minmax(100px, 1fr)); }
/* All 3 columns: never below 100px, share space equally above that */

/* Auto-responsive: pack as many 200px cols as fit */
.grid { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); }`,
    output: `/* Container 900px, grid-template-columns: 1fr 2fr 1fr */
/* Free space = 900px, distributed: 225px | 450px | 225px */
/* 300px + 1fr: sidebar=300px, main=600px (900-300=600 free) */`,
    explanation: "The `fr` unit only distributes free space — space remaining after all non-fr tracks are sized. `1fr` after a `300px` column gets all remaining space. Multiple `fr` tracks divide proportionally: `1fr 2fr` gives 1/3 and 2/3 of free space. `minmax(0, 1fr)` vs `minmax(auto, 1fr)`: `auto` minimum respects the track's content size (won't shrink below it), `0` minimum allows unlimited shrinking — important for preventing overflow in grid items.",
    pitfall: "`1fr` has an implicit `min-size: auto` which means it won't shrink below the content size. Use `minmax(0, 1fr)` when you need the column to shrink freely (e.g., to truncate long text).",
    interviewerExpectation: {
      junior: "Know `fr` divides space, that `1fr 1fr` = equal columns.",
      mid: "Explain free-space calculation, write `repeat(auto-fill, minmax(..., 1fr))`.",
      senior: "Distinguish `minmax(0, 1fr)` vs `minmax(auto, 1fr)`, explain how Grid and Flexbox both use similar free-space distribution logic.",
    },
    realWorldUse: "Every Grid layout. Responsive card grids without media queries.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["CSS-grid", "fr", "minmax", "responsive", "grid-template-columns"],
    followUp: ["Why use `minmax(0, 1fr)` instead of `1fr`?", "What is `repeat(auto-fill, ...)`?"],
    related: ["C007"],
  },

  // ── Positioning ───────────────────────────────────────────────────────────

  {
    id: "C009",
    file: "css",
    tier: "surface",
    topic: "Positioning",
    question: "What are the CSS `position` values and how does each work?",
    answer: "`static` (default): follows normal flow. `relative`: offset from its normal position, still occupies space. `absolute`: removed from flow, positioned relative to nearest `position: non-static` ancestor. `fixed`: removed from flow, positioned relative to viewport, stays on scroll. `sticky`: hybrid — in flow until scroll threshold, then behaves like `fixed` within its scroll container.",
    quickAnswer: "`static` = flow. `relative` = nudge from flow. `absolute` = removed, relative to positioned ancestor. `fixed` = viewport. `sticky` = flow until scroll threshold.",
    example: `/* Relative: offset without leaving flow */
.nudge {
  position: relative;
  top: 4px; /* moves down 4px, gap left in flow */
}

/* Absolute: tooltip positioned to parent */
.parent { position: relative; } /* establishes containing block */
.tooltip {
  position: absolute;
  top: 100%; left: 0;  /* below parent's bottom-left */
}

/* Fixed: header that stays on scroll */
.nav { position: fixed; top: 0; width: 100%; }

/* Sticky: sidebar that sticks while content scrolls */
.sidebar {
  position: sticky;
  top: 80px; /* distance from scroll container top */
}`,
    output: `/* absolute without positioned ancestor → positions to <html> */
/* fixed: not affected by scroll, not affected by transform on ancestors... */
/* EXCEPT: if ancestor has transform/filter → fixed becomes absolute-like */
/* sticky: requires a defined height on the scroll container */`,
    explanation: "The containing block for `absolute` is the nearest ancestor with `position: relative/absolute/fixed/sticky` or a CSS transform. Without one, it walks up to the document root. `sticky` requires the element to have room to scroll within its parent — if the parent is exactly the same height as the sticky element, stickiness never triggers. `position: fixed` is broken by ancestor `transform`, `filter`, or `will-change: transform` — this is a famous CSS gotcha.",
    pitfall: "`position: fixed` inside a transformed ancestor doesn't stay fixed to the viewport — the transform creates a new stacking context that breaks the fixed positioning. This commonly breaks modals inside animated containers.",
    interviewerExpectation: {
      junior: "Name all 5 values and their basic behavior.",
      mid: "Explain containing block for absolute, sticky requirements.",
      senior: "Discuss stacking context, z-index layers, the transform/fixed bug, `position: fixed` in modals.",
    },
    realWorldUse: "Tooltips, dropdowns, modals, sticky headers, sticky sidebars. Every non-trivial UI.",
    estimatedTime: "3 min",
    interviewFrequency: "Very High",
    tags: ["position", "absolute", "fixed", "sticky", "relative"],
    followUp: ["What is a stacking context?", "Why does `position: fixed` break inside transformed elements?"],
    related: ["C010"],
  },

  {
    id: "C010",
    file: "css",
    tier: "midground",
    topic: "Positioning",
    question: "What is a stacking context and how does `z-index` work?",
    answer: "A stacking context is an independent layer where `z-index` comparisons happen. `z-index` only works on positioned elements (non-static) and flex/grid children. `z-index` values only compete within the same stacking context — a child with `z-index: 9999` can't appear above a sibling stacking context with `z-index: 1`. New stacking contexts are created by: `position: relative/absolute + z-index`, `opacity < 1`, `transform`, `filter`, `isolation: isolate`, and others.",
    quickAnswer: "`z-index` only works within same stacking context. High z-index can't escape its parent context. `isolation: isolate` creates new context without visual change.",
    example: `/* z-index battle in different contexts */
.parent-a { position: relative; z-index: 1; } /* creates context */
.parent-b { position: relative; z-index: 2; } /* creates context */

.child-a { position: relative; z-index: 999; }
.child-b { position: relative; z-index: 1; }

/* child-a (inside parent-a z-index:1) appears BELOW child-b
   (inside parent-b z-index:2) despite child-a having z-index:999 */

/* isolation: isolate — create context without side effects */
.modal-root {
  isolation: isolate;
  /* children compete only within this context */
  /* no z-index needed on parent, no visual changes */
}`,
    output: `/* Stacking order (back to front): */
/* 1. background/borders of context root */
/* 2. negative z-index children */
/* 3. block flow descendants */
/* 4. floats */
/* 5. inline descendants */
/* 6. z-index: auto / 0 positioned descendants */
/* 7. positive z-index descendants */`,
    explanation: "The most common real-world `z-index` bug: a developer sets `z-index: 9999` on a modal, but it appears under a tooltip. Reason: the modal's ancestor has an `opacity` or `transform` that created a stacking context, capping the modal's z-index to that context's level. Fix: move the modal to the document root with a portal (React `createPortal`), or use `isolation: isolate` carefully.",
    pitfall: "Animated elements (`transition: transform`) create a stacking context during the animation. This can cause elements to momentarily appear above others during transitions, then revert. Use `will-change: transform` to persistently create the context so behavior is consistent.",
    interviewerExpectation: {
      junior: "Know `z-index` only works on positioned elements.",
      mid: "Explain stacking context, why `z-index: 9999` can fail.",
      senior: "Identify all stacking context triggers, fix modal/z-index bugs with portals or `isolation`, understand `will-change` implications.",
    },
    realWorldUse: "Modal portals, dropdown menus over headers, tooltip layering. React `createPortal` solves stacking context for modals by appending to `<body>`.",
    estimatedTime: "3–4 min",
    interviewFrequency: "High",
    tags: ["z-index", "stacking-context", "position", "isolation", "layers"],
    followUp: ["What creates a stacking context?", "How does `createPortal` fix z-index issues in React?"],
    related: ["C009"],
  },

  // ── CSS Variables ─────────────────────────────────────────────────────────

  {
    id: "C011",
    file: "css",
    tier: "surface",
    topic: "CSS Variables",
    question: "What are CSS custom properties (variables) and how do they work?",
    answer: "CSS custom properties (aka CSS variables) are defined with `--` prefix and accessed via `var()`. They cascade and inherit like other CSS properties. They're scoped to the element they're defined on and all its descendants. Unlike Sass variables (compile-time), CSS variables are runtime — they can be updated with JavaScript, respond to media queries, and cross Shadow DOM boundaries (unlike regular CSS properties).",
    quickAnswer: "Define: `--color: red` on an element. Use: `color: var(--color)`. Inherit down the DOM. Can be changed with JS at runtime.",
    example: `/* Define on :root = global scope */
:root {
  --color-primary: #1a73e8;
  --spacing-md: 16px;
  --font-size-base: 1rem;
}

/* Use anywhere */
.btn {
  background: var(--color-primary);
  padding: var(--spacing-md);
  font-size: var(--font-size-base);
}

/* Fallback value */
.card {
  color: var(--card-text, black); /* black if --card-text not set */
}

/* Dynamic theming — JS update */
document.documentElement.style.setProperty('--color-primary', '#ff6b6b');

/* Dark mode via data attribute */
[data-theme="dark"] {
  --color-primary: #90cdf4;
}`,
    output: `/* --color-primary changed via JS → all elements using it update instantly */
/* Sass: variables resolved at compile time, can't change at runtime */
/* Computed value: var() resolved at computed-value time, not parse time */`,
    explanation: "CSS custom properties are inherited — a variable set on a parent is available to all descendants without re-declaring. They can reference other variables: `--spacing-lg: calc(var(--spacing-md) * 2)`. Invalid values don't fall back to the default — if `var()` resolves to a type mismatch, the property becomes its initial value. The fallback in `var(--x, fallback)` only applies if the variable is not defined, not if it's defined with an invalid value.",
    pitfall: "Setting a variable to an invalid value for the property type doesn't trigger the fallback — CSS variables store raw tokens, not typed values. `--size: red; width: var(--size)` → `width` becomes `0` (initial value), not the fallback.",
    interviewerExpectation: {
      junior: "Define and use CSS variables, know `:root` for global scope.",
      mid: "Use fallbacks, update via JS, implement theming.",
      senior: "Explain inheritance model, invalid-at-computed-value-time behavior, how variables cross Shadow DOM for theming.",
    },
    realWorldUse: "Theming, dark mode, design tokens, component API (Tailwind v4 is built on CSS variables).",
    estimatedTime: "2 min",
    interviewFrequency: "Very High",
    tags: ["CSS-variables", "custom-properties", "theming", "dark-mode", "var()"],
    followUp: ["How do CSS variables differ from Sass variables?", "What happens if you set a CSS variable to an invalid value?"],
    related: ["C004"],
  },

  // ── Pseudo-classes & Pseudo-elements ──────────────────────────────────────

  {
    id: "C012",
    file: "css",
    tier: "surface",
    topic: "Pseudo-classes & Pseudo-elements",
    question: "What is the difference between pseudo-classes and pseudo-elements?",
    answer: "Pseudo-classes (`:`) select elements based on state or position — they target existing elements: `:hover`, `:focus`, `:nth-child()`, `:not()`, `:is()`. Pseudo-elements (`::`) create virtual elements that don't exist in the DOM — they generate content: `::before`, `::after`, `::first-line`, `::placeholder`, `::selection`. The double colon (`::`) distinguishes pseudo-elements from pseudo-classes (CSS3+). Single colon still works for legacy reasons.",
    quickAnswer: "`:` = pseudo-class (state/position of existing element). `::` = pseudo-element (creates virtual DOM node). `:hover` vs `::before`.",
    example: `/* Pseudo-classes: state-based */
a:hover { color: blue; }
input:focus { outline: 2px solid blue; }
li:nth-child(odd) { background: #f5f5f5; }
p:not(.special) { color: gray; }
:is(h1, h2, h3) { font-weight: bold; }  /* specificity = highest arg */

/* Pseudo-elements: generate content */
.card::before {
  content: "";
  display: block;
  width: 100%;
  height: 4px;
  background: var(--color-primary);
}

p::first-line { font-weight: bold; }
::selection { background: yellow; }
input::placeholder { color: #aaa; font-style: italic; }`,
    output: `/* ::before/::after: virtual first/last child inside the element */
/* content: "" required for ::before/::after to render (even empty string) */
/* ::before/::after: don't appear in DOM, can't be selected by JS */`,
    explanation: "`::before` and `::after` are the most used pseudo-elements. They appear as the first/last child of the element in the rendering, but are not in the DOM. They require `content` property (even `content: ''`). Commonly used for decorative lines, badges, clearfix, and custom checkbox/radio styles. `:nth-child(an+b)` formula: `:nth-child(2n)` = even, `:nth-child(2n+1)` = odd, `:nth-child(3n)` = every third.",
    pitfall: "`:nth-child()` counts among all siblings of any type. `:nth-of-type()` counts only siblings of the same element type. `li:nth-child(2)` selects `<li>` that is the 2nd child of its parent — it fails if the 2nd child is not an `<li>`. `:nth-of-type(2)` finds the 2nd `<li>` regardless of position.",
    interviewerExpectation: {
      junior: "Know `:` vs `::`, common examples of each.",
      mid: "Use `::before`/`::after` for decoration, write `nth-child` selectors.",
      senior: "Explain `:is()`, `:where()`, `:has()`, `nth-child` vs `nth-of-type`, `:focus-visible` vs `:focus`.",
    },
    realWorldUse: "Custom styles, decorative elements, clearfix, state styles. Tailwind's `hover:`, `focus:` prefixes generate pseudo-class rules.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["pseudo-class", "pseudo-element", "before", "after", "nth-child"],
    followUp: ["What is the difference between `:nth-child()` and `:nth-of-type()`?", "What does `:has()` do?"],
    related: ["C003"],
  },

  // ── Responsive Design ─────────────────────────────────────────────────────

  {
    id: "C013",
    file: "css",
    tier: "surface",
    topic: "Responsive Design",
    question: "What are media queries and how do you write them?",
    answer: "Media queries apply CSS rules conditionally based on device characteristics — viewport width (`max-width`, `min-width`), orientation, display type, etc. Mobile-first: write base styles for mobile, `min-width` queries override for larger screens. Desktop-first: write base styles for desktop, `max-width` queries override for smaller. Mobile-first is best practice — progressive enhancement, simpler default styles.",
    quickAnswer: "@media rules apply CSS conditionally by viewport/device. Mobile-first = `min-width` breakpoints building up. Always preferred.",
    example: `/* Mobile-first: base = mobile, override up */
.nav {
  flex-direction: column;  /* mobile: stack vertically */
}
@media (min-width: 768px) {
  .nav { flex-direction: row; }  /* tablet: horizontal */
}
@media (min-width: 1024px) {
  .nav { gap: 32px; }  /* desktop: more spacing */
}

/* Other media features */
@media (prefers-color-scheme: dark) {
  :root { --bg: #0a0a0a; }
}
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
@media (hover: none) {
  .tooltip { display: none; } /* touch devices: no hover */
}`,
    output: `/* min-width: 768px → applies on 768px and above */
/* max-width: 767px → applies on 767px and below */
/* Don't use both on the same breakpoint — pick one approach */`,
    explanation: "Mobile-first produces cleaner CSS — mobile styles are simpler (single column, basic spacing) and don't need to be undone. Desktop-first requires `max-width` queries to override complex desktop layouts back to simple mobile, often with redundant resets. `@media (prefers-reduced-motion)` is critical for accessibility — users with vestibular disorders can be harmed by excessive animation. `@media (hover: none)` detects touch devices where hover states don't apply.",
    pitfall: "Using `px` in media queries ignores user browser font-size settings. Use `em` in media queries: `@media (min-width: 48em)` — 48em at browser default = 768px, but scales with user font-size preference.",
    interviewerExpectation: {
      junior: "Write basic `min-width` queries, know mobile-first means `min-width`.",
      mid: "Use `prefers-color-scheme`, `prefers-reduced-motion`, explain em vs px in queries.",
      senior: "Discuss Container Queries as an evolution beyond media queries, CSS logical properties for i18n.",
    },
    realWorldUse: "Every responsive design. Tailwind generates media-query-based responsive classes. Next.js SSR renders all breakpoints at once; media queries handle visibility client-side.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Very High",
    tags: ["media-queries", "responsive", "mobile-first", "breakpoints"],
    followUp: ["What is mobile-first design?", "What are Container Queries?"],
    related: ["C014"],
  },

  {
    id: "C014",
    file: "css",
    tier: "midground",
    topic: "Responsive Design",
    question: "What are CSS Container Queries?",
    answer: "Container Queries apply CSS based on the size of a containing element, not the viewport. `@container` rules fire when the container matches a size condition. This enables truly component-based responsive design — a card component adapts to its container's width, not the viewport. The container must be declared with `container-type: inline-size` (or `size`).",
    quickAnswer: "`@container` = media query based on parent element size, not viewport. Components adapt to their container. Viewport-independent responsive design.",
    example: `/* Declare the container */
.card-wrapper {
  container-type: inline-size;
  container-name: card;  /* optional, for targeting specific containers */
}

/* Card adapts to its wrapper size */
.card {
  display: flex;
  flex-direction: column;
}

@container card (min-width: 400px) {
  .card {
    flex-direction: row;  /* wide container → horizontal layout */
  }
  .card-image {
    width: 40%;
  }
}

/* Without a name: matches nearest container ancestor */
@container (min-width: 300px) {
  .card-title { font-size: 1.25rem; }
}`,
    output: `/* Same <Card> component:
  In a 300px sidebar → column layout (small container)
  In an 800px main → row layout (wide container)
  Viewport width irrelevant — container width controls */`,
    explanation: "Before container queries, component responsive design required JavaScript ResizeObserver or duplicating components. Now a card component can render differently based on where it's placed — sidebar vs main content vs grid cell — without knowing its context. `container-type: inline-size` only measures the inline (horizontal) axis. `container-type: size` measures both axes but has more layout implications.",
    pitfall: "A container cannot query its own size — it must be an ancestor of the elements being styled. The container itself is not responsive to the query; its children are.",
    interviewerExpectation: {
      junior: "Know container queries exist as component-scoped breakpoints.",
      mid: "Implement a container query, explain `container-type`.",
      senior: "Compare to media queries, discuss composition with design systems, `@container style()` queries for CSS variable conditions.",
    },
    realWorldUse: "Design systems where components reuse across different layout contexts. Supported in all modern browsers (2023+). Next.js component-level responsive design.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["container-queries", "responsive", "@container", "modern-CSS"],
    followUp: ["What is the difference between `container-type: inline-size` and `size`?", "Can you query container style variables?"],
    related: ["C013"],
  },

  // ── Animations & Transitions ──────────────────────────────────────────────

  {
    id: "C015",
    file: "css",
    tier: "surface",
    topic: "Animations & Transitions",
    question: "What is the difference between CSS `transition` and `animation`?",
    answer: "`transition` animates a property between two states triggered by a state change (hover, focus, class toggle). It requires a start and end state — CSS does the interpolation. `animation` uses `@keyframes` to define intermediate states and runs on load or when a class is applied, independent of state changes. Transitions are simpler; animations are for complex multi-step sequences or auto-running effects.",
    quickAnswer: "`transition` = state-change interpolation (hover → normal). `animation` = keyframe sequence, can run on load, loop, reverse.",
    example: `/* Transition: interpolates between states */
.btn {
  background: blue;
  transform: scale(1);
  transition: background 0.3s ease, transform 0.2s ease-out;
}
.btn:hover {
  background: darkblue;
  transform: scale(1.05);
}

/* Animation: runs independently via keyframes */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to   { opacity: 1; transform: translateY(0); }
}

.modal {
  animation: fadeIn 0.3s ease-out both;
}

/* Multi-step */
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50%       { transform: scale(1.05); }
}
.badge { animation: pulse 1.5s ease-in-out infinite; }`,
    output: `/* transition: needs a trigger to start (hover, focus, class change) */
/* animation: starts on its own, can loop, reverse, delay */
/* "both": fill-mode — applies keyframe styles before start and after end */`,
    explanation: "`transition` only has two states: before and after. `@keyframes` can have unlimited stops (`0%, 25%, 50%, 75%, 100%`). `animation-fill-mode: both` applies the `from` values before the animation starts and retains the `to` values after it ends — prevents flashing. `animation-play-state: paused` pauses an animation without removing it — useful for hover-to-pause. Animating `transform` and `opacity` is GPU-accelerated; animating `width`, `height`, `top`, `left` triggers layout recalculation (expensive).",
    pitfall: "Animating layout-triggering properties (`width`, `margin`, `top`) causes reflow on every frame — expensive. Always prefer `transform` and `opacity`. For positional animations, use `transform: translate()` instead of `top`/`left`.",
    interviewerExpectation: {
      junior: "Know both create animation, `transition` needs a trigger.",
      mid: "Use `@keyframes`, `fill-mode`, timing functions. Choose GPU-safe properties.",
      senior: "Explain layout thrashing, `will-change` for promotion to compositor layer, `prefers-reduced-motion` compliance, FLIP animation technique.",
    },
    realWorldUse: "Hover states, modal entrances, loading spinners, skeleton screens, page transitions. Respect `prefers-reduced-motion` always.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["transition", "animation", "keyframes", "performance", "GPU"],
    followUp: ["Why should you animate `transform` instead of `top`/`left`?", "What is the FLIP animation technique?"],
    related: ["C016"],
  },

  {
    id: "C016",
    file: "css",
    tier: "midground",
    topic: "Animations & Transitions",
    question: "What are CSS easing functions and timing functions?",
    answer: "Easing functions control animation acceleration over time. Built-ins: `ease` (fast then slow), `linear` (constant speed), `ease-in` (slow start), `ease-out` (slow end), `ease-in-out` (slow start and end). `cubic-bezier(x1, y1, x2, y2)` for custom curves. `steps(n)` for discrete frame-by-frame animation. Good easing makes animations feel natural; linear motion looks robotic.",
    quickAnswer: "`ease` = fast then slow. `ease-out` = decelerates (most natural for appearing UI). `ease-in` = accelerates (best for disappearing UI). `cubic-bezier` for custom.",
    example: `/* Context-appropriate easing */
.modal-enter {
  animation: slideIn 0.25s ease-out; /* decelerates as it settles */
}
.modal-exit {
  animation: slideOut 0.2s ease-in;  /* accelerates as it leaves */
}

/* Spring-like bounce */
.bounce {
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  /* overshoot: control point y > 1 */
}

/* Stepped animation (sprite, typewriter) */
.typewriter {
  animation: type 2s steps(20, end);
  /* 20 discrete steps, no interpolation */
}

/* Custom spring with CSS @property (Houdini) */
@property --progress {
  syntax: "<number>";
  inherits: false;
  initial-value: 0;
}`,
    output: `/* ease-out: decelerates → feels like object arrives naturally */
/* ease-in: accelerates → feels like object is dismissed urgently */
/* cubic-bezier y > 1 or < 0: overshoot / undershoot (spring feel) */
/* steps(): sprite sheet animation, no interpolation between frames */`,
    explanation: "UI motion guidelines (Material Design, Apple HIG) recommend: entering elements use `ease-out` (decelerates, feels natural landing), exiting elements use `ease-in` (accelerates, feels like it's being pulled away). `linear` is appropriate for looping animations (spinners, progress bars) where deceleration would feel wrong. The cubic-bezier control points can exceed 0–1 on the y axis to create spring/overshoot effects.",
    pitfall: "Using `ease-in` for entering UI feels wrong — it starts slow and arrives fast, making the user wait then be startled. Match easing to the semantic of the motion.",
    interviewerExpectation: {
      junior: "Know ease/linear/ease-in/ease-out exist.",
      mid: "Choose appropriate easing for enter/exit, write a `cubic-bezier`.",
      senior: "Design animation systems (duration scale, easing tokens), explain `steps()`, discuss spring physics libraries vs CSS.",
    },
    realWorldUse: "Every animated component. Framer Motion provides spring physics; CSS easing covers most production needs.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["easing", "timing-function", "cubic-bezier", "animation", "motion"],
    followUp: ["When should you use `ease-in` vs `ease-out`?", "What does `steps()` do?"],
    related: ["C015"],
  },

  // ── Modern CSS ────────────────────────────────────────────────────────────

  {
    id: "C017",
    file: "css",
    tier: "midground",
    topic: "Modern CSS",
    question: "What does `:has()` do and why is it significant?",
    answer: "`:has()` is the 'parent selector' — it selects an element based on what it contains. `div:has(img)` selects `<div>` elements that contain an `<img>`. Previously impossible in pure CSS, `:has()` enables styling parents and siblings based on their descendants. Supported in all modern browsers since late 2023.",
    quickAnswer: "`:has()` = parent selector. `form:has(input:invalid)` styles the form based on its children's state. The missing CSS feature finally landed.",
    example: `/* Style a card if it has an image */
.card:has(img) {
  grid-template-rows: auto 1fr;
}

/* Style the label when input is focused */
.field:has(input:focus) label {
  color: blue;
  transform: translateY(-8px);
}

/* Style form when any input is invalid */
form:has(input:invalid) .submit-btn {
  opacity: 0.5;
  pointer-events: none;
}

/* Navigation with open dropdown — style siblings */
.nav-item:has(.dropdown:hover) ~ .nav-item {
  opacity: 0.5;
}

/* Count-based layout: fewer than 3 items → center */
.grid:has(.item:nth-child(3)) {
  justify-content: flex-start;
}`,
    output: `/* Before :has(): JS required to add classes to parent based on children */
/* After :has(): pure CSS, reactive to DOM state, no JavaScript needed */
/* Specificity of :has() = specificity of its argument */`,
    explanation: "`:has()` was the last major missing primitive in CSS selectors — all other selectors could only select descendants, not ancestors. It enables floating labels, parent-state-driven styling, and complex layout switches without JavaScript class toggling. Specificity of `:has(X)` matches the specificity of selector `X`. `:has()` can take complex selectors: `:has(> img.featured)` (direct child with class), `:has(+ .sibling)` (adjacent sibling).",
    pitfall: "`:has()` is not supported in Firefox before 121 (Dec 2023). Check caniuse for your target browser support. Performance: complex `:has()` selectors can be expensive on large DOMs — the browser must check many elements.",
    interviewerExpectation: {
      junior: "Know `:has()` selects parents based on children.",
      mid: "Write practical `:has()` selectors for label animation, form state.",
      senior: "Discuss specificity, browser support timeline, performance considerations, how it replaces common JS class-toggling patterns.",
    },
    realWorldUse: "Floating labels, parent-state-driven styling, layout switches based on child count. Modern design systems adopting it in 2024+.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Medium",
    tags: [":has()", "modern-CSS", "parent-selector", "selectors"],
    followUp: ["What was the CSS feature request for `:has()` called before it shipped?", "How does `:has()` specificity work?"],
    related: ["C012", "C013"],
  },

  {
    id: "C018",
    file: "css",
    tier: "midground",
    topic: "Modern CSS",
    question: "What is the `clamp()` function and when do you use it?",
    answer: "`clamp(min, preferred, max)` constrains a value between a minimum and maximum. When the preferred value is between min and max, it's used as-is. `clamp(1rem, 2.5vw, 2rem)` means: never smaller than 1rem, never larger than 2rem, scale with viewport between those bounds. Used for fluid typography and spacing without breakpoints.",
    quickAnswer: "`clamp(min, preferred, max)` = responsive value without media queries. Fluid typography, spacing that scales smoothly with viewport.",
    example: `/* Fluid typography: scales from 1rem (mobile) to 2rem (desktop) */
h1 {
  font-size: clamp(1.5rem, 4vw + 1rem, 3rem);
  /* 4vw + 1rem: grow with viewport, 1rem base so it's readable at any DPI */
}

/* Fluid spacing */
.section {
  padding: clamp(24px, 5vw, 80px);
}

/* Fluid width */
.content {
  width: clamp(320px, 80%, 900px);
  /* min 320px, prefer 80% of container, max 900px */
  margin-inline: auto;
}

/* Without clamp: two breakpoints, two values */
/* With clamp: continuous interpolation — no step change */`,
    output: `/* Viewport 320px: clamp(1.5rem, 4vw+1rem, 3rem) */
/*   preferred = 4*3.2 + 16 = 28.8px ≈ 1.8rem → between min/max → 1.8rem */
/* Viewport 1440px: preferred = 4*14.4+16 = 73.6px = 4.6rem > max 3rem → 3rem */`,
    explanation: "`clamp()` is syntactic sugar for `max(min, min(preferred, max))`. The `vw`-based preferred value creates a linear relationship between viewport width and the property value. Adding a fixed component (`1rem + 2vw`) makes it DPI-aware — pure `vw` would make text too large on high-DPI displays. `clamp()` with logical properties (`font-size: clamp(...)`) is the modern fluid typography approach championed by CSS Tricks and adopted by design systems.",
    pitfall: "Avoid pure `vw` without a fixed component for font sizes — text becomes illegibly large on wide monitors. Always combine: `clamp(min, X + Yvw, max)`.",
    interviewerExpectation: {
      junior: "Know `clamp` constrains a value between min and max.",
      mid: "Write fluid typography with `clamp`, explain why `vw + rem` formula is better than pure `vw`.",
      senior: "Design a fluid type scale, discuss `min()`, `max()`, `clamp()` as a system, generate values with CSS tools.",
    },
    realWorldUse: "Fluid typography, responsive spacing tokens. Tailwind v4 uses fluid design utilities. Replaces many breakpoint changes.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["clamp()", "fluid-typography", "responsive", "modern-CSS", "vw"],
    followUp: ["How is `clamp(a, b, c)` equivalent to `max(a, min(b, c))`?", "What is the `min()` function used for?"],
    related: ["C013", "C011"],
  },

  // ── Performance ───────────────────────────────────────────────────────────

  {
    id: "C019",
    file: "css",
    tier: "midground",
    topic: "Performance",
    question: "What CSS properties trigger layout, paint, and composite? Why does it matter?",
    answer: "Browser rendering has three stages: Layout (compute positions/sizes), Paint (fill pixels), Composite (merge layers). Changing layout-triggering properties (width, height, margin, padding, top, left, font-size) forces layout recalculation for the whole subtree — expensive. Paint-only properties (color, background, box-shadow) skip layout but repaint. Composite-only properties (transform, opacity) skip layout and paint — handled by GPU. Always animate with `transform`/`opacity` for 60fps.",
    quickAnswer: "`transform`/`opacity` → GPU, no layout/paint = cheap. `width`/`top` → layout recalculation = expensive. Animate only composite properties.",
    example: `/* EXPENSIVE: triggers layout on every frame */
@keyframes bad {
  from { top: 0; width: 100px; }
  to   { top: 100px; width: 200px; }
}

/* CHEAP: compositor-layer only, GPU-handled */
@keyframes good {
  from { transform: translateY(0) scaleX(0.5); }
  to   { transform: translateY(100px) scaleX(1); }
}

/* Force GPU layer (use sparingly) */
.animated {
  will-change: transform; /* promote to composite layer proactively */
  /* or: transform: translateZ(0); (legacy hack) */
}

/* Skeleton screen without layout: opacity only */
.skeleton {
  animation: shimmer 1.5s ease-in-out infinite;
}
@keyframes shimmer {
  0%, 100% { opacity: 0.4; }
  50%       { opacity: 0.8; }
}`,
    output: `/* Layout properties: width, height, margin, padding, top, left, font-size, display */
/* Paint properties: color, background, box-shadow, border-color */
/* Composite only: transform, opacity, filter (GPU composited) */
/* DevTools Performance tab: green=composite, yellow=layout, purple=paint */`,
    explanation: "Layout recalculation ('reflow') is slow because changing one element's size can affect all its siblings and ancestors. Painting fills pixels on the CPU. Compositing merges layers on the GPU — massively faster. `will-change: transform` tells the browser to pre-promote the element to its own GPU layer. Overusing `will-change` wastes GPU memory — only use it for elements that will definitely animate.",
    pitfall: "Putting `will-change: transform` on every element (or `*`) wastes GPU memory and can actually harm performance. Use it only on elements you know will animate, and remove it after the animation completes.",
    interviewerExpectation: {
      junior: "Know layout-triggering properties are expensive, `transform`/`opacity` are cheap.",
      mid: "Identify animation performance issues, use `will-change` correctly.",
      senior: "Discuss compositor thread, `requestAnimationFrame`, `contain: strict`, Chrome DevTools Rendering panel, `content-visibility: auto`.",
    },
    realWorldUse: "Smooth scroll animations, 60fps UI transitions, skeleton screens, any animation in performance-sensitive UI.",
    estimatedTime: "3–4 min",
    interviewFrequency: "High",
    tags: ["performance", "layout", "paint", "composite", "will-change", "GPU"],
    followUp: ["What is `content-visibility: auto`?", "What is `contain: layout paint`?"],
    related: ["C015"],
  },

  // ── Typography ────────────────────────────────────────────────────────────

  {
    id: "C020",
    file: "css",
    tier: "surface",
    topic: "Typography",
    question: "What is the difference between `em`, `rem`, `px`, and `%` in CSS?",
    answer: "`px` = absolute device pixels (doesn't scale with user preferences). `em` = relative to the element's own `font-size` — compounds when nested. `rem` = relative to root (`<html>`) `font-size` — consistent, doesn't compound. `%` = relative to parent's value of the same property. Best practice: use `rem` for font sizes and spacing (respects user preferences), `px` for borders/shadows (should never scale), `em` for component-scoped spacing that should scale with text, `%` for widths.",
    quickAnswer: "`px` = absolute. `rem` = relative to root, consistent. `em` = relative to own font-size, compounds. `%` = relative to parent. Use `rem` for type/spacing.",
    example: `html { font-size: 16px; } /* default browser font-size */

/* rem: always relative to root → predictable */
h1 { font-size: 2rem; }    /* 32px always */
p  { font-size: 1rem; }    /* 16px always */

/* em: relative to element's own font-size → compounding danger */
.parent { font-size: 1.5em; }  /* 24px (1.5 × 16) */
.child  { font-size: 1.5em; }  /* 36px (1.5 × 24) ← compounded! */

/* em for component spacing (scales with text) */
.btn {
  font-size: 1rem;
  padding: 0.75em 1.5em; /* scales with button's font-size */
}

/* % for widths */
.sidebar { width: 30%; } /* 30% of parent's width */

/* Respect user font preferences */
html { font-size: 100%; }  /* NOT 16px — use % or no value */`,
    output: `/* User sets browser font to 20px (accessibility):
  px: 16px stays 16px (ignores user pref)
  rem: 1rem = 20px (respects user pref)
  em: compounds from 20px */`,
    explanation: "Setting `html { font-size: 16px }` breaks user font preferences — if the user has set their browser to 20px for readability, `16px` overrides it. Use `html { font-size: 100% }` or no declaration at all. Tailwind's default spacing uses `rem` units based on a 16px root. `1rem = 16px` is a convention, not a rule — the actual value depends on the root font size.",
    pitfall: "Using `em` for font sizes inside nested components causes the 'compounding problem' — `1.5em` inside `1.5em` inside `1.5em` = `3.375em`. Always use `rem` for font sizes.",
    interviewerExpectation: {
      junior: "Know `px` is absolute, `rem`/`em` are relative.",
      mid: "Explain compounding em problem, why `rem` is preferred for font, when to use each unit.",
      senior: "Discuss accessibility (user font preferences), `font-size: 100%` on html, `ch` and `ex` units, logical properties.",
    },
    realWorldUse: "Every stylesheet. Tailwind uses `rem`. Accessibility-aware design requires avoiding fixed `px` font sizes.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Very High",
    tags: ["units", "rem", "em", "px", "typography", "accessibility"],
    followUp: ["Why should you avoid `html { font-size: 62.5%; }`?", "What is the `ch` unit?"],
    related: ["C013", "C018"],
  },

  // ── CSS Architecture ──────────────────────────────────────────────────────

  {
    id: "C021",
    file: "css",
    tier: "midground",
    topic: "CSS Architecture",
    question: "What is BEM and why do people use CSS methodologies?",
    answer: "BEM (Block–Element–Modifier) is a naming convention: `.block`, `.block__element`, `.block--modifier`. It keeps specificity flat (all class selectors, no nesting), makes intent readable, and prevents naming collisions. CSS methodologies (BEM, SMACSS, CUBE CSS) solve the same problems: specificity escalation, naming conflicts, unclear component boundaries, and unmaintainable CSS at scale.",
    quickAnswer: "BEM: `.block__element--modifier`. Flat specificity (all 0,1,0). Self-documenting names. Prevents conflicts at scale.",
    example: `/* BEM naming */
.card { }                    /* Block: standalone component */
.card__title { }             /* Element: part of block */
.card__image { }             /* Element: part of block */
.card--featured { }          /* Modifier: variant of block */
.card__title--large { }      /* Modifier on an element */

/* CSS */
.card { background: white; border-radius: 8px; }
.card__title { font-size: 1.25rem; font-weight: 600; }
.card--featured { border: 2px solid gold; }
.card--featured .card__title { color: gold; }

/* All selectors: specificity (0,1,0) — easy to override */

/* vs. non-BEM */
.card .title { }             /* (0,2,0) — harder to override */
#card-1 .title { }           /* (1,1,0) — nightmare */`,
    output: `/* HTML: <div class="card card--featured"><h3 class="card__title card__title--large"> */
/* Self-documenting: clearly a featured card with a large title */
/* Specificity: (0,1,0) throughout — predictable overrides */`,
    explanation: "CSS Modules (Next.js default) and CSS-in-JS solve the same problems as BEM but automatically — they generate unique class names, eliminating naming conflicts without manual conventions. Tailwind eliminates the problem differently by avoiding component-level CSS class names entirely. BEM is still widely used in pure CSS projects and component libraries. Understanding BEM's motivation explains why modern tooling was built.",
    pitfall: "BEM can get verbose. `.navigation__list-item__link--active` is too deep — BEM recommends flattening: `.nav__link--active`. If you need more than one `__` level, reconsider component boundaries.",
    interviewerExpectation: {
      junior: "Know BEM naming convention, what Block/Element/Modifier mean.",
      mid: "Explain the specificity benefits, when BEM applies vs CSS Modules.",
      senior: "Compare methodologies (BEM vs SMACSS vs CUBE CSS vs atomic), discuss how Tailwind and CSS Modules make BEM unnecessary.",
    },
    realWorldUse: "Component libraries, legacy codebases, teams not using CSS Modules. Understanding BEM explains the architecture decisions in any codebase.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Medium",
    tags: ["BEM", "CSS-architecture", "naming", "specificity", "methodology"],
    followUp: ["How do CSS Modules solve the same problem as BEM?", "What is CUBE CSS?"],
    related: ["C003", "C004"],
  },

  // ── Display & Overflow ────────────────────────────────────────────────────

  {
    id: "C022",
    file: "css",
    tier: "surface",
    topic: "Display & Overflow",
    question: "What is the difference between `display: none`, `visibility: hidden`, and `opacity: 0`?",
    answer: "`display: none` removes element from layout — no space, not focusable, screen readers skip it. `visibility: hidden` hides visually but preserves space — children can override with `visibility: visible`. `opacity: 0` fully transparent but interactive — space preserved, clickable, accessible. All three hide visually but differ in layout impact, accessibility, and interactivity.",
    quickAnswer: "`display: none` = removed from layout + accessibility tree. `visibility: hidden` = hidden, space preserved. `opacity: 0` = transparent but interactive + accessible.",
    example: `/* display: none — element gone from layout */
.modal { display: none; }
/* Takes no space, Tab skips it, screen reader ignores it */
/* Cannot transition from display: none (animates instantly) */

/* visibility: hidden — space preserved */
.placeholder { visibility: hidden; }
/* Takes space, Tab skips it, screen reader ignores it */
/* Can transition with visibility + opacity combo */

/* opacity: 0 — invisible but interactive */
.ghost { opacity: 0; }
/* Takes space, still clickable (invisible buttons!), screen reader reads it */

/* Correct fade in/out: */
.panel {
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.3s, visibility 0.3s;
}
.panel.open {
  opacity: 1;
  visibility: visible;
}`,
    output: `/* display: none → not in layout, no focus, no screen reader */
/* visibility: hidden → in layout, no focus, no screen reader */
/* opacity: 0 → in layout, focusable, screen reader reads it (bug risk!) */
/* opacity: 0 + pointer-events: none → invisible, not clickable, but still accessible */`,
    explanation: "`opacity: 0` is particularly dangerous — elements remain interactive and keyboard-focusable. Pressing Tab can land on an invisible button, Enter activates it. Always pair `opacity: 0` with `pointer-events: none` and consider `tabindex='-1'` for hidden panels. The `visibility` + `opacity` combo allows smooth transitions — `visibility: hidden` prevents interaction and screen reader access while `opacity: 0` provides the visual fade.",
    pitfall: "Trying to `transition` from `display: none` doesn't work — browsers can't interpolate display. Use `visibility` + `opacity` together, or the View Transitions API for more complex cases.",
    interviewerExpectation: {
      junior: "Know all three hide elements, `display: none` removes from layout.",
      mid: "Explain accessibility impact of each, use `opacity` + `visibility` combo for transitions.",
      senior: "Discuss `content-visibility`, `inert` attribute (better than manual tabindex management), View Transitions API.",
    },
    realWorldUse: "Modals, dropdowns, off-canvas menus, tooltips. Incorrect use of `opacity: 0` causes invisible interactive elements — accessibility bug.",
    estimatedTime: "2 min",
    interviewFrequency: "Very High",
    tags: ["display:none", "visibility", "opacity", "accessibility", "transitions"],
    followUp: ["Why can't you transition `display: none` to `display: block`?", "What is the `inert` HTML attribute?"],
    related: ["C009", "C015"],
  },

  // ── Selectors ─────────────────────────────────────────────────────────────

  {
    id: "C023",
    file: "css",
    tier: "surface",
    topic: "Selectors",
    question: "What are CSS combinators?",
    answer: "Combinators define the relationship between two selectors: descendant (space) selects any nested child; child (`>`) selects direct children only; adjacent sibling (`+`) selects immediately following sibling; general sibling (`~`) selects all following siblings. Choosing the right combinator avoids unintended matches and keeps specificity low.",
    quickAnswer: "`A B` = any descendant. `A > B` = direct child. `A + B` = adjacent sibling. `A ~ B` = all following siblings.",
    example: `/* Descendant: any nested level */
.nav a { color: blue; }  /* all <a> inside .nav at any depth */

/* Child: direct children only */
.nav > li { display: flex; }  /* only direct <li> children */
/* Nested <ul> > <li> not matched */

/* Adjacent sibling: immediately after */
h2 + p { margin-top: 0; }  /* first <p> immediately after <h2> */

/* General sibling: all following */
.error ~ .field { border-color: red; }  /* all .field after .error */

/* Practical: label after checkbox trick */
input[type="checkbox"] { display: none; }
input[type="checkbox"]:checked + label { background: blue; }`,
    output: `/* .nav a: matches <a> in nested <ul> inside .nav */
/* .nav > a: only <a> directly inside .nav */
/* h2 + p: matches only if <p> immediately follows <h2> with no element between */
/* .error ~ .field: matches all .field siblings after .error (not before) */`,
    explanation: "The adjacent sibling (`+`) is commonly used for removing top margin from the first element in a sequence: `* + * { margin-top: 1rem }` (lobotomized owl selector) adds margin to every element except the first. The general sibling (`~`) enables pure CSS state machines — toggling a hidden checkbox and using `~` to affect following siblings is how CSS-only accordions and modals work.",
    pitfall: "Combinators only select forward/downward in the DOM — there's no parent or previous sibling selector in CSS (`:has()` partially solves the parent case). Also: combinators add to specificity based on the component selectors, not the combinator itself.",
    interviewerExpectation: {
      junior: "Name and use all four combinators.",
      mid: "Use adjacent sibling for spacing patterns, child selector for component scoping.",
      senior: "Discuss the owl selector, CSS-only state patterns using sibling combinators, performance of descendant selectors.",
    },
    realWorldUse: "Spacing between siblings, form state styling, component scoping.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["combinators", "selectors", "child", "sibling", "descendant"],
    followUp: ["What is the owl selector (`* + *`)?", "Can you select a parent element in CSS?"],
    related: ["C003", "C012"],
  },

  // ── Layout Fundamentals ───────────────────────────────────────────────────

  {
    id: "C024",
    file: "css",
    tier: "surface",
    topic: "Layout Fundamentals",
    question: "What is the difference between `inline`, `block`, and `inline-block` display?",
    answer: "`block` elements start on a new line, take full available width, respect all box model properties. `inline` elements flow in text, ignore `width`/`height`, only respect horizontal `padding`/`margin`. `inline-block` flows like inline text but respects `width`, `height`, and all box model properties — a hybrid. Common block: `<div>`, `<p>`, `<h1>`–`<h6>`. Common inline: `<span>`, `<a>`, `<strong>`, `<em>`.",
    quickAnswer: "`block` = own line, full width. `inline` = flows with text, no width/height. `inline-block` = flows with text + full box model.",
    example: `/* Block: stacks vertically, full width */
div { display: block; }
/* <div> followed by <div> → each on own line */

/* Inline: flows with text */
span { display: inline; }
/* width: 100px on <span> has NO effect */
/* vertical margin/padding: doesn't push other lines */

/* Inline-block: flows with text, respects box model */
.badge {
  display: inline-block;
  width: 24px; height: 24px;    /* works */
  padding: 4px;                 /* all sides work */
  vertical-align: middle;
}

/* Practical: navigation items inline */
.nav li {
  display: inline-block;
  margin: 0 8px;
}`,
    output: `/* Inline element: margin-top has no effect on surrounding lines */
/* Inline element: padding-top/bottom renders but doesn't push content */
/* Inline-block: small whitespace gap between elements (font-size: 0 fix) */`,
    explanation: "The inline-block whitespace gap is a classic gotcha — HTML whitespace (newlines, spaces) between `inline-block` elements renders as a small gap. Fix: set `font-size: 0` on parent and restore on children, or use Flexbox instead. Flexbox largely replaced `inline-block` for layout but `inline-block` is still useful for badges, tags, and button-like inline elements. CSS replaced `table` display values — `display: table-cell` was the pre-Flexbox vertical centering hack.",
    pitfall: "Vertical `margin` on inline elements (between text lines) doesn't expand the line height or push surrounding lines — it just overflows. To push siblings apart, use `display: inline-block` or wrap in a block.",
    interviewerExpectation: {
      junior: "Name the three modes, know block stacks and inline flows.",
      mid: "Explain inline height/margin limitations, use inline-block correctly.",
      senior: "Discuss flow context, BFC (block formatting context), how Flexbox/Grid replace most inline-block use cases.",
    },
    realWorldUse: "Badge and tag components, mixed-flow layouts, understanding inherited display values on semantic elements.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["display", "inline", "block", "inline-block", "layout"],
    followUp: ["What is a Block Formatting Context (BFC)?", "How do you fix the whitespace gap between inline-block elements?"],
    related: ["C001", "C005"],
  },

  {
    id: "C025",
    file: "css",
    tier: "midground",
    topic: "Layout Fundamentals",
    question: "What is `overflow` and what are the different values?",
    answer: "`overflow` controls what happens when content exceeds its container's dimensions. `visible` (default): content spills out. `hidden`: clips overflow, no scroll. `scroll`: always shows scrollbars. `auto`: shows scrollbars only when needed. `clip`: like hidden but more strict (no programmatic scroll). Setting `overflow: hidden` creates a Block Formatting Context, which contains floats and prevents margin collapse.",
    quickAnswer: "`visible` = spills out. `hidden` = clips. `scroll` = always scrollbars. `auto` = scrollbars when needed. `overflow: hidden` also creates BFC.",
    example: `/* Clip overflowing content */
.avatar {
  width: 48px; height: 48px;
  border-radius: 50%;
  overflow: hidden; /* clips img to circle */
}

/* Scrollable container */
.code-block {
  max-height: 300px;
  overflow-y: auto;   /* vertical scroll when needed */
  overflow-x: scroll; /* always show horizontal scrollbar */
}

/* BFC: contain floats */
.clearfix { overflow: hidden; }

/* Text truncation */
.ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  /* width must be set or element must be constrained */
}`,
    output: `/* overflow: hidden on body → hides page scroll on modal open */
/* overflow: auto vs scroll: "auto" is preferred — scroll wastes space on desktop */
/* overflow-x/y can be set independently (both must be non-visible for scroll to work) */`,
    explanation: "`overflow: hidden` is a side-effect-heavy property — it also clips `position: sticky` children (sticky elements won't stick inside an overflow: hidden parent). Single-line text truncation with ellipsis requires all three: `white-space: nowrap`, `overflow: hidden`, `text-overflow: ellipsis`. Multi-line ellipsis uses `-webkit-line-clamp` (now standardized as `line-clamp`).",
    pitfall: "`overflow: hidden` breaks `position: sticky` — sticky elements need to scroll within their overflow container. If your sticky sidebar doesn't stick, an `overflow: hidden` ancestor is usually the culprit.",
    interviewerExpectation: {
      junior: "Know the four values and what they do.",
      mid: "Use `overflow: hidden` for clipping, explain BFC creation, text truncation.",
      senior: "Discuss sticky/overflow interaction, `overflow: clip` vs `hidden`, `line-clamp`, `overscroll-behavior`.",
    },
    realWorldUse: "Avatar circles, code blocks, modal lock (`body overflow: hidden`), sticky sidebars.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["overflow", "scroll", "hidden", "BFC", "text-overflow"],
    followUp: ["Why does `overflow: hidden` break `position: sticky`?", "What is `overscroll-behavior`?"],
    related: ["C009", "C024"],
  },

  // ── Practical Patterns ────────────────────────────────────────────────────

  {
    id: "C026",
    file: "css",
    tier: "surface",
    topic: "Practical Patterns",
    question: "How do you center an element both horizontally and vertically in CSS?",
    answer: "Modern approaches: 1) Flexbox on parent: `display: flex; justify-content: center; align-items: center`. 2) Grid: `display: grid; place-items: center`. 3) Absolute + transform: `position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%)` — no width/height needed. 4) Margin auto (horizontal only, in Flex/Grid): `margin: auto`. Each has different use cases.",
    quickAnswer: "Flexbox: `display:flex; justify-content:center; align-items:center`. Grid: `place-items:center`. Both are 2 lines and work everywhere.",
    example: `/* Method 1: Flexbox (most common) */
.parent {
  display: flex;
  justify-content: center;
  align-items: center;
}

/* Method 2: Grid — even shorter */
.parent {
  display: grid;
  place-items: center; /* shorthand for align-items + justify-items */
}

/* Method 3: Absolute + transform (for overlays, modals) */
.modal {
  position: absolute; /* or fixed for viewport centering */
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  /* works without knowing modal dimensions */
}

/* Method 4: margin auto in flex (single item) */
.child {
  margin: auto; /* expands all margins equally in flex context */
}`,
    output: `/* Grid place-items: shorthand for align-items + justify-items */
/* transform: translate(-50%, -50%) → offsets element by its own half-size */
/* Old method: margin-top: -50%; doesn't work (% = parent width, not height) */`,
    explanation: "Before Flexbox, centering vertically required negative margins with known heights, table-cell tricks, or absolute + negative margins. `transform: translate(-50%, -50%)` works because `translate` `%` is relative to the element's own size, while `top: 50%` is relative to the parent. For viewport centering of modals: use `position: fixed` instead of `absolute`. `place-items: center` is Grid shorthand — works for single items or grid cells.",
    pitfall: "Using `text-align: center` and `vertical-align: middle` doesn't center block elements — only inline content within a cell-like container.",
    interviewerExpectation: {
      junior: "Know at least Flexbox centering method.",
      mid: "Know all four methods, choose correctly for the use case.",
      senior: "Discuss `place-items`, logical properties (`margin-inline: auto`), why old methods required known dimensions.",
    },
    realWorldUse: "Modals, empty states, loading spinners, card content alignment. Most common CSS interview question.",
    estimatedTime: "2 min",
    interviewFrequency: "Very High",
    tags: ["centering", "flexbox", "grid", "positioning", "layout"],
    followUp: ["What is `place-items` shorthand?", "How do you center a fixed-position modal?"],
    related: ["C005", "C007", "C009"],
  },

  {
    id: "C027",
    file: "css",
    tier: "midground",
    topic: "Practical Patterns",
    question: "What is the `:focus-visible` pseudo-class and why is it preferred over `:focus`?",
    answer: "`:focus-visible` applies focus styles only when the browser determines focus came from keyboard navigation (not mouse click). `:focus` fires on both mouse click and keyboard. Using `:focus-visible` removes the visible ring when users click buttons (better mouse UX) while keeping it when they Tab to elements (required keyboard UX). It's the modern accessible approach — remove focus ring for mouse, keep for keyboard.",
    quickAnswer: "`:focus-visible` = keyboard-only focus ring. `:focus` = always. Use `:focus-visible` to remove mouse click outlines while preserving keyboard accessibility.",
    example: `/* OLD: remove focus ring for everyone (accessibility violation) */
:focus { outline: none; } /* NEVER DO THIS */

/* OLD: remove only for mouse clicks (manual workaround) */
:focus:not(:focus-visible) { outline: none; }

/* MODERN: just use :focus-visible */
:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

/* Optional: remove focus ring entirely for mouse clicks */
:focus:not(:focus-visible) {
  outline: none;
}

/* Per-component custom focus */
.btn:focus-visible {
  box-shadow: 0 0 0 3px rgba(0, 120, 255, 0.4);
  outline: none; /* replaced by box-shadow */
}`,
    output: `/* Click button with mouse: no outline */
/* Tab to button: outline visible */
/* User with keyboard: can always see where focus is */
/* :focus-visible heuristic: keyboard navigation → visible; mouse click → not visible */`,
    explanation: "The browser's `:focus-visible` heuristic considers the user's last input type — if they used keyboard (Tab, Shift+Tab, arrow keys), `:focus-visible` matches. If they clicked with the mouse, it doesn't. This heuristic can be overridden per-element with `focusVisible: true` in JS. WCAG 2.4.7 requires visible keyboard focus — setting `outline: none` without a replacement is an accessibility violation.",
    pitfall: "Removing `:focus` outlines without replacement (`outline: none` globally) is an accessibility violation and blocks keyboard users. Always provide a visible alternative via `:focus-visible` or a custom `box-shadow`.",
    interviewerExpectation: {
      junior: "Know `:focus-visible` exists for keyboard-only focus styles.",
      mid: "Implement focus styles correctly, explain the WCAG requirement.",
      senior: "Discuss focus management in SPAs (route change focus), skip links, ARIA focus management for modals.",
    },
    realWorldUse: "Button components, form inputs, interactive elements. Every UI component library implements this.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: [":focus-visible", ":focus", "accessibility", "keyboard-navigation", "WCAG"],
    followUp: ["Is removing `:focus` outline an accessibility violation?", "What is WCAG 2.4.7?"],
    related: ["C003", "C012"],
  },

  {
    id: "C028",
    file: "css",
    tier: "midground",
    topic: "Practical Patterns",
    question: "How do CSS `transform` functions work?",
    answer: "`transform` applies geometric transformations: `translate()` (move), `scale()` (resize), `rotate()` (angle), `skew()` (shear). Multiple functions compose as a matrix, applied right to left. Transform doesn't affect layout — the element keeps its original space. `transform-origin` controls the pivot point. All transforms happen on the compositor layer — no reflow, no repaint.",
    quickAnswer: "Transform moves/scales/rotates without affecting layout. Composited — no reflow. Multiple functions apply right-to-left.",
    example: `/* Move without affecting layout */
.tooltip { transform: translateY(-8px); }

/* Scale with transform-origin */
.btn:hover { transform: scale(1.05); }
.btn { transform-origin: center; } /* default pivot */
.menu { transform-origin: top left; } /* expand from top-left */

/* Compose: order matters! */
.box {
  /* translate then rotate — moves THEN rotates around new position */
  transform: translate(50px, 50px) rotate(45deg);

  /* rotate then translate — rotates THEN moves along rotated axis! */
  transform: rotate(45deg) translate(50px, 50px);
}

/* 3D transforms */
.card {
  transform: perspective(1000px) rotateY(30deg);
  transform-style: preserve-3d; /* for 3D children */
  backface-visibility: hidden;  /* hide back face in flip animations */
}`,
    output: `/* translate(50px, 50px) rotate(45deg): element moves 50px right+down, then rotates */
/* rotate(45deg) translate(50px, 50px): element rotates, then moves 50px along rotated axes */
/* 50px movement with 45deg rotation: moves diagonally in original coords */`,
    explanation: "Transforms are applied as matrix multiplication, right to left. `rotate(45deg) translate(50px, 0)` means: in the rotated coordinate system, translate 50px along the (now-diagonal) X axis. This is why order matters. `perspective()` on individual elements vs `perspective` property on parent: individual gives each child its own vanishing point; parent property gives a shared vanishing point for 3D scene compositing.",
    pitfall: "Applying `transform` on an element creates a stacking context — this can break `position: fixed` children (they become relative to the transformed ancestor instead of the viewport).",
    interviewerExpectation: {
      junior: "Know `translate`, `scale`, `rotate` functions.",
      mid: "Compose transforms, explain `transform-origin`, GPU compositing benefit.",
      senior: "Explain matrix multiplication order, 3D transforms, perspective, how transform creates stacking context and breaks fixed positioning.",
    },
    realWorldUse: "Animations, hover effects, carousel slides, 3D flip cards, modal slide-in.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["transform", "translate", "scale", "rotate", "GPU", "compositing"],
    followUp: ["Why does `transform` create a stacking context?", "What is `transform-style: preserve-3d`?"],
    related: ["C015", "C019", "C009"],
  },

  {
    id: "C029",
    file: "css",
    tier: "midground",
    topic: "Practical Patterns",
    question: "What are CSS logical properties and when should you use them?",
    answer: "Logical properties map to physical directions based on writing mode and text direction. Instead of `margin-left`, use `margin-inline-start` (= left in LTR, right in RTL). Instead of `width`, use `inline-size`. Instead of `padding-top`, use `padding-block-start`. They ensure layouts work correctly for RTL languages (Arabic, Hebrew) and vertical scripts (Japanese, Chinese) without separate `[dir='rtl']` overrides.",
    quickAnswer: "Logical: `margin-inline-start` = left in LTR, right in RTL. `inline-size` = width. Avoid `margin-left` for i18n layouts.",
    example: `/* Physical → Logical equivalents */
margin-left      → margin-inline-start
margin-right     → margin-inline-end
margin-top       → margin-block-start
margin-bottom    → margin-block-end

padding-top      → padding-block-start
width            → inline-size
height           → block-size
top              → inset-block-start
left             → inset-inline-start

/* Practical: RTL-safe icon spacing */
.icon-btn {
  /* Physical: breaks in RTL — icon always on left */
  /* padding-left: 32px; */

  /* Logical: icon on correct side in all directions */
  padding-inline-start: 32px;
}

/* Shorthand */
margin-inline: auto;      /* horizontal centering, writing-mode safe */
padding-block: 16px 24px; /* top/bottom */
inset: 0;                 /* all four sides */`,
    output: `/* LTR: margin-inline-start = margin-left */
/* RTL (dir="rtl"): margin-inline-start = margin-right */
/* Vertical writing mode: inline = vertical, block = horizontal */`,
    explanation: "Tailwind v3+ ships logical property utilities (`ms-*` for `margin-inline-start`, `me-*` for `margin-inline-end`). `inset: 0` is shorthand for `top: 0; right: 0; bottom: 0; left: 0` — the most concise way to fill a positioned container. Support is universal in all modern browsers. Projects with i18n requirements (especially Middle Eastern markets) should use logical properties throughout.",
    pitfall: "Mixing logical and physical properties on the same element can cause unexpected results. Pick one approach and be consistent. `border-radius` has logical equivalents too: `border-start-start-radius` etc. (less commonly used).",
    interviewerExpectation: {
      junior: "Know logical properties exist for RTL support.",
      mid: "Use `inline-size`, `margin-inline`, `padding-block` correctly.",
      senior: "Design RTL-compatible layout system, discuss writing-mode, `direction` property, Tailwind logical utilities.",
    },
    realWorldUse: "Internationalized apps, RTL language support (Arabic, Hebrew), design systems that ship globally.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Low",
    tags: ["logical-properties", "RTL", "i18n", "writing-mode", "margin-inline"],
    followUp: ["What is `writing-mode` in CSS?", "How does Tailwind handle logical properties?"],
    related: ["C002", "C020"],
  },

  {
    id: "C030",
    file: "css",
    tier: "bedrock",
    topic: "Practical Patterns",
    question: "What is `will-change` and what are the risks of overusing it?",
    answer: "`will-change` hints to the browser which properties an element will animate, allowing it to pre-optimize — usually by promoting the element to its own compositor layer before the animation starts. Prevents jank at animation start. Values: `transform`, `opacity`, `scroll-position`. Overusing it wastes GPU memory (each layer consumes VRAM), can hurt performance, and creates unintended stacking contexts.",
    quickAnswer: "`will-change: transform` pre-promotes element to GPU layer. Prevents jank. Only add before animation, remove after. Overuse = VRAM waste + stacking context side effects.",
    example: `/* Correct: add before animation, remove after */
.card {
  transition: transform 0.3s;
}
.card:hover {
  will-change: transform; /* wrong: too late — animation already starting */
}

/* Better: on a parent trigger */
.card-list:hover .card {
  will-change: transform; /* pre-hints while hovering the list, before card hover */
}

/* Or: JS-based lifecycle management */
el.addEventListener('mouseenter', () => {
  el.style.willChange = 'transform';
});
el.addEventListener('animationend', () => {
  el.style.willChange = 'auto'; /* clean up */
});

/* WRONG: applying to everything */
* { will-change: transform; } /* destroys performance */

/* Animation already on compositor? No need */
.spinner { animation: spin 1s linear infinite; }
/* transform animation is already GPU — will-change redundant here */`,
    output: `/* Each will-change: transform → new compositor layer → VRAM allocation */
/* 1000 list items with will-change → 1000 layers → GPU memory exhaustion */
/* Side effect: creates stacking context → breaks fixed/sticky in children */`,
    explanation: "`will-change` should be a last resort for performance-critical animations that exhibit jank even when using `transform`/`opacity`. The browser's default animation heuristics are good — applying `will-change` upfront often provides no benefit and wastes resources. The correct pattern is dynamic: add it just before an animation starts, remove it when done. CSS animations on `transform`/`opacity` are already compositor-eligible without explicit `will-change`.",
    pitfall: "Putting `will-change: transform` on every card/list item 'just in case' is cargo-culted — it actively harms performance by consuming GPU memory for elements that may never animate. Profile first; optimize second.",
    interviewerExpectation: {
      junior: "Know `will-change` exists as a performance hint.",
      mid: "Explain GPU layer promotion, when to use/not use it.",
      senior: "Discuss VRAM budget, stacking context side effects, Chrome Layers panel for debugging layer counts, prefer `contain: strict` for broader optimization.",
    },
    realWorldUse: "Carousel animations, complex scroll effects, game-like UIs with many simultaneous animations. Profile with DevTools Layers panel before adding.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["will-change", "GPU", "performance", "compositor", "layers"],
    followUp: ["How do you check GPU layer count in Chrome DevTools?", "What is `contain: strict`?"],
    related: ["C019", "C015"],
  },

];
