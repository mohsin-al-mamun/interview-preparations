import type { Question } from "./types";

export const typescriptQuestions: Question[] = [
  // ── Type System Basics ────────────────────────────────────────────────────

  {
    id: "TS001",
    file: "typescript",
    tier: "surface",
    topic: "Type System Basics",
    question: "What is the difference between `type` and `interface` in TypeScript?",
    answer: "Both declare shapes for objects, but with key differences. `interface` supports declaration merging — you can declare the same interface twice and TypeScript merges them. `type` is more flexible: it can alias primitives, unions, intersections, tuples, and computed types. `interface` can only describe object shapes and function signatures. For extending: `interface` uses `extends`, `type` uses `&` (intersection). In practice, prefer `interface` for object shapes you might extend or augment; prefer `type` for unions, mapped types, and complex compositions.",
    quickAnswer: "`interface` merges declarations and extends with `extends`; `type` handles unions, primitives, and complex compositions.",
    example: `// Interface — mergeable
interface User { id: number; }
interface User { name: string; } // merged: id + name

// Type — union, primitives, mapped
type ID = string | number;
type Readonly<T> = { readonly [K in keyof T]: T[K] };`,
    explanation: "Declaration merging is the killer feature of `interface` — third-party libraries use it for augmentation. `type` wins for utility types, conditional types, and mapped types because it supports more syntax.",
    pitfall: "Both `interface` and `type` can be used for class `implements`. The real trap: trying to merge a `type` (fails) or trying to use an `interface` in a union (works but not ideal).",
    interviewerExpectation: {
      junior: "Know they both describe shapes and roughly when to use each.",
      mid: "Explain declaration merging and which is better for extends vs intersection.",
      senior: "Discuss when declaration merging matters (library augmentation, module declaration), and when conditional/mapped types force you to use `type`.",
    },
    realWorldUse: "React component props are usually `interface` (so users can extend them). Utility/helper types are always `type`.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Very High",
    tags: ["type", "interface", "declaration-merging", "extends"],
    followUp: ["Can a class implement a type alias?", "What is declaration merging used for in practice?"],
    related: ["TS002", "TS007"],
  },

  {
    id: "TS002",
    file: "typescript",
    tier: "surface",
    topic: "Type System Basics",
    question: "What is the difference between union types (`|`) and intersection types (`&`)?",
    answer: "A union type (`A | B`) means a value can be *either* A *or* B — it must satisfy at least one. An intersection type (`A & B`) means a value must satisfy *both* A *and* B simultaneously. Union = OR, Intersection = AND. With unions you can only access members common to all variants (without narrowing). With intersections you get all members of both types.",
    quickAnswer: "Union = either A or B. Intersection = must be both A and B.",
    example: `type Dog = { bark: () => void };
type Cat = { meow: () => void };

// Union — one or the other
type Pet = Dog | Cat;
const p: Pet = { bark: () => {} }; // OK

// Intersection — must have both
type DogCat = Dog & Cat;
const dc: DogCat = { bark: () => {}, meow: () => {} }; // must have both`,
    explanation: "Unions are used for values that can be multiple things (API responses, discriminated unions). Intersections are used to compose types (mixins, extending object shapes without interface extends).",
    pitfall: "Intersecting primitive types produces `never`: `type T = string & number` → `never`. Common mistake: using `&` when you meant to extend an object shape incorrectly.",
    interviewerExpectation: {
      junior: "Explain OR vs AND with a simple example.",
      mid: "Explain member access rules (union = common members only without narrowing).",
      senior: "Discuss distributive conditional types over unions, and when intersections of incompatible primitives produce `never`.",
    },
    realWorldUse: "Union types: API response with success/error variants. Intersection types: composing config objects from multiple partial shapes.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Very High",
    tags: ["union", "intersection", "types"],
    followUp: ["What happens when you intersect two incompatible primitive types?", "How do discriminated unions use the union type?"],
    related: ["TS001", "TS018"],
  },

  {
    id: "TS003",
    file: "typescript",
    tier: "surface",
    topic: "Type System Basics",
    question: "What is the difference between `any`, `unknown`, and `never`?",
    answer: "`any` disables type checking — you can do anything with it and assign it anywhere. It's an escape hatch that removes safety. `unknown` is the type-safe counterpart: you can assign anything to it but can't use it without narrowing first. It forces you to check what you have before using it. `never` represents a value that never exists — a function that always throws, an impossible type intersection, or the empty union. It's the bottom type: assignable to everything but nothing is assignable to it (except `never` itself).",
    quickAnswer: "`any` = no safety. `unknown` = safe any (must narrow before use). `never` = impossible/unreachable value.",
    example: `// any — unsafe
let a: any = 5;
a.foo.bar; // no error, will crash at runtime

// unknown — safe
let u: unknown = 5;
u.foo; // Error: must narrow first
if (typeof u === 'number') u.toFixed(2); // OK after narrowing

// never — exhaustiveness check
type Shape = 'circle' | 'square';
function area(s: Shape) {
  if (s === 'circle') return 1;
  if (s === 'square') return 2;
  const _: never = s; // error if Shape gains a new variant
}`,
    explanation: "`unknown` is what `any` should have been — it forces discipline. `never` is powerful for exhaustiveness checking in discriminated unions: if you have a switch with all cases handled, assigning the default to `never` will cause a compile error if someone adds a new variant without updating the switch.",
    pitfall: "Devs often reach for `any` when `unknown` is safer. Another trap: not realizing that a function with return type `never` means it *never returns* (throws or infinite loops) — different from `void`.",
    interviewerExpectation: {
      junior: "Distinguish `any` from `unknown`. Know `never` exists.",
      mid: "Explain why `unknown` is safer and how to narrow it. Explain `never` for unreachable branches.",
      senior: "Use `never` for exhaustiveness, explain the type hierarchy (top types: `any`/`unknown`; bottom type: `never`), and discuss when `never` appears in conditional types.",
    },
    realWorldUse: "`unknown` for parsed JSON or API responses. `never` for switch exhaustiveness in Redux reducers. Avoid `any` — use ESLint `@typescript-eslint/no-explicit-any`.",
    estimatedTime: "3–4 min",
    interviewFrequency: "Very High",
    tags: ["any", "unknown", "never", "type-safety"],
    followUp: ["How do you narrow an `unknown` type?", "When does a function have return type `never`?"],
    related: ["TS016", "TS021"],
  },

  {
    id: "TS004",
    file: "typescript",
    tier: "surface",
    topic: "Type System Basics",
    question: "What are literal types and how are they used?",
    answer: "Literal types restrict a variable to one specific value rather than any value of that type. `'left'` is a literal string type — not just any string, exactly the string `'left'`. Literal types can be string, number, or boolean. They're most powerful in union combinations to create precise value sets, and as discriminants in discriminated unions.",
    quickAnswer: "Literal types restrict to a specific value: `type Dir = 'left' | 'right' | 'up' | 'down'`.",
    example: `// String literals
type Direction = 'left' | 'right' | 'up' | 'down';

// Number literals
type Coin = 1 | 5 | 10 | 25;

// Boolean literal (mostly for conditional types)
type True = true;

// In function signature
function move(dir: Direction, steps: 1 | 2 | 3) {}
move('left', 1); // OK
move('diagonal', 1); // Error

// Const assertion for object/array literals
const config = { mode: 'dark', size: 3 } as const;
// config.mode: "dark" (literal), not string`,
    pitfall: "`as const` is the go-to for preserving literal types in objects. Without it, TypeScript widens `{ mode: 'dark' }` to `{ mode: string }`. Also: `let` widened to base type, `const` preserves literal — `const x = 'left'` gives type `'left'`, `let x = 'left'` gives `string`.",
    interviewerExpectation: {
      junior: "Know that literals restrict to specific values and can be unioned.",
      mid: "Explain widening behavior (`let` vs `const`) and `as const`.",
      senior: "Discuss `as const` on objects, template literal types building on string literals, and using literals as discriminants.",
    },
    realWorldUse: "Event names, status codes, config options, Redux action types.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["literal-types", "as-const", "union", "widening"],
    followUp: ["What is type widening?", "What does `as const` do?"],
    related: ["TS002", "TS018", "TS033"],
  },

  {
    id: "TS005",
    file: "typescript",
    tier: "surface",
    topic: "Type System Basics",
    question: "What is the `readonly` modifier and how does it differ from `const`?",
    answer: "`const` is a JavaScript variable binding — it prevents reassignment of the variable itself but doesn't protect the object's properties. `readonly` is a TypeScript type-level constraint on a property — it prevents reassignment of that property through the type system. `readonly` is erased at compile time; `const` persists in runtime JavaScript. `Readonly<T>` makes all properties readonly. `readonly` arrays (`ReadonlyArray<T>` or `readonly T[]`) prevent mutation methods like `push` and `pop`.",
    quickAnswer: "`const` = variable can't be reassigned. `readonly` = property can't be reassigned (type-level only).",
    example: `const obj = { x: 1, y: 2 };
obj.x = 10; // OK — const doesn't protect properties
obj = {}; // Error — can't reassign the variable

interface Point { readonly x: number; readonly y: number; }
const p: Point = { x: 1, y: 2 };
p.x = 10; // Error — readonly property
p = { x: 3, y: 4 }; // Also error — const binding

// ReadonlyArray
const arr: readonly number[] = [1, 2, 3];
arr.push(4); // Error — no push on readonly array
arr[0] = 99; // Error`,
    pitfall: "`readonly` is shallow — a `readonly` property that is itself an object still has mutable properties. `as const` creates deep readonly. Also: `readonly` is stripped at runtime, so you can bypass it with `as any`.",
    interviewerExpectation: {
      junior: "Know `readonly` prevents property reassignment in types.",
      mid: "Distinguish from `const`, explain shallow vs deep readonly, mention `Readonly<T>`.",
      senior: "Discuss immutability patterns, `as const` for deep readonly, and when readonly arrays matter for API design.",
    },
    realWorldUse: "Immutable state objects in Redux. API response shapes that shouldn't be mutated. Constructor-set properties in classes.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["readonly", "const", "immutability", "Readonly"],
    followUp: ["Is `readonly` enforced at runtime?", "How do you make all nested properties readonly?"],
    related: ["TS001", "TS030"],
  },

  {
    id: "TS006",
    file: "typescript",
    tier: "surface",
    topic: "Type System Basics",
    question: "What are tuple types and when do you use them?",
    answer: "Tuples are fixed-length arrays where each element has a known type at a specific index. Unlike arrays (homogeneous, variable length), tuples are heterogeneous and fixed. They're useful for representing structured data where position matters: function return values that avoid named objects, coordinate pairs, useState-style return values.",
    quickAnswer: "Tuples = fixed-length array with known type at each position.",
    example: `type Pair = [string, number];
const entry: Pair = ['age', 25]; // OK
const bad: Pair = [25, 'age']; // Error — wrong order

// Optional tuple elements (must be at the end)
type Config = [string, number?];

// Rest in tuples
type StringsAndNumber = [...string[], number];

// Labeled tuples (TS 4.0+)
type Range = [start: number, end: number];

// Real use: useState-style hook return
function useToggle(): [boolean, () => void] {
  let state = false;
  return [state, () => { state = !state; }];
}
const [on, toggle] = useToggle();`,
    pitfall: "Tuples are assignable to arrays — `[string, number]` is assignable to `(string | number)[]`. Can surprise you in function parameters. Also: no runtime enforcement — it's purely compile-time.",
    interviewerExpectation: {
      junior: "Know tuples are fixed-length typed arrays.",
      mid: "Explain when to use tuples vs objects, labeled tuples, destructuring.",
      senior: "Discuss variadic tuples, rest elements in tuples, and how they enable type-safe spread patterns.",
    },
    realWorldUse: "React hook return values (`[state, setter]`). CSV row parsing. Coordinate systems.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["tuple", "array", "destructuring"],
    followUp: ["What is a labeled tuple?", "How do variadic tuple types work?"],
    related: ["TS001", "TS002"],
  },

  {
    id: "TS007",
    file: "typescript",
    tier: "surface",
    topic: "Type System Basics",
    question: "What is a type assertion (`as`) and when should you use it?",
    answer: "Type assertions tell TypeScript 'trust me, I know this is type X' — they override the inferred type without any runtime change. Two syntaxes: `value as Type` (preferred) or `<Type>value` (legacy, conflicts with JSX). Use assertions when you have information the compiler can't infer — e.g., DOM queries return `HTMLElement | null` but you know it's specifically an `HTMLInputElement`. Assertions don't convert types; they just suppress errors. If the assertion is wrong, you'll get a runtime error.",
    quickAnswer: "`as` overrides inferred type with no runtime effect. Use sparingly when you know more than TypeScript does.",
    example: `// DOM — TypeScript returns HTMLElement | null
const input = document.querySelector('#email') as HTMLInputElement;
input.value; // OK — we asserted it's an input

// Double assertion to bypass incompatible types (a red flag)
const x = 'hello' as unknown as number; // compiles, wrong at runtime

// Non-null assertion (!) — special assertion
const el = document.getElementById('app')!; // assert not null`,
    pitfall: "Overusing `as` defeats TypeScript's purpose. The non-null assertion `!` is particularly dangerous — it's fine if you're certain, but wrong if the element doesn't exist at runtime. Prefer narrowing (if checks) over assertions.",
    interviewerExpectation: {
      junior: "Know `as` changes the perceived type at compile time, not runtime.",
      mid: "Know when assertions are appropriate vs when narrowing is better.",
      senior: "Discuss double assertion (`as unknown as T`), `satisfies` vs `as`, and when `as` is a code smell.",
    },
    realWorldUse: "DOM element queries. Parsing JSON from API. Narrowing discriminated union variants when TypeScript can't infer.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["type-assertion", "as", "non-null-assertion", "casting"],
    followUp: ["What's the difference between `as` and a type guard?", "What is the non-null assertion operator?"],
    related: ["TS003", "TS016", "TS019"],
  },

  {
    id: "TS008",
    file: "typescript",
    tier: "surface",
    topic: "Type System Basics",
    question: "What are `void`, `undefined`, and `never` as function return types?",
    answer: "`void` means the function returns nothing useful — it may return `undefined` implicitly. Used for functions with side effects. `undefined` means the function explicitly returns `undefined`. `void` and `undefined` are nearly interchangeable as return types, but `void` signals intent: don't use this return value. `never` means the function *never returns* — it throws an exception or runs an infinite loop. A function that always throws has return type `never`, not `void`.",
    quickAnswer: "`void` = returns nothing (use the return value for nothing). `never` = never returns at all (throws or infinite loops).",
    example: `function logMessage(msg: string): void {
  console.log(msg);
  // implicitly returns undefined — that's fine
}

function fail(msg: string): never {
  throw new Error(msg);
  // never reaches end — return type is never
}

function infiniteLoop(): never {
  while (true) {}
}

// void in callbacks
arr.forEach((item): void => { console.log(item); });`,
    pitfall: "A function with `return;` has return type `undefined`, not `never`. `never` requires the function to be provably unreachable (always throw or infinite loop). Mistaking `void` for `never` is common.",
    interviewerExpectation: {
      junior: "Distinguish `void` from `undefined`. Know `never` means unreachable.",
      mid: "Explain when TS infers `never` vs `void` for functions.",
      senior: "Discuss `never` in control flow narrowing (after a `never` function call, subsequent code is unreachable), and `void` in higher-order function types.",
    },
    realWorldUse: "`never` for error throwing utilities. `void` for event handlers and callbacks. `undefined` rarely as explicit return.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["void", "undefined", "never", "return-type"],
    followUp: ["Can a `void` function return `undefined`?", "Why would you ever annotate a return type as `never`?"],
    related: ["TS003"],
  },

  // ── Generics ──────────────────────────────────────────────────────────────

  {
    id: "TS009",
    file: "typescript",
    tier: "midground",
    topic: "Generics",
    question: "What are generics and why are they useful?",
    answer: "Generics let you write reusable code that works with multiple types while preserving type safety. Instead of accepting `any`, a generic function accepts a *type parameter* `<T>` — the caller supplies the actual type. This gives you the flexibility of `any` without losing type information. The returned type is linked to the input type — TypeScript can infer it from usage.",
    quickAnswer: "Generics = type parameters for reusable, type-safe code. `function identity<T>(x: T): T` preserves the type through the function.",
    example: `// Without generics — loses type info
function identity(x: any): any { return x; }
const n = identity(42); // type: any — lost the number info

// With generics — type preserved
function identity<T>(x: T): T { return x; }
const n = identity(42); // type: number — inferred!
const s = identity('hi'); // type: string

// Generic with multiple type params
function pair<A, B>(a: A, b: B): [A, B] { return [a, b]; }

// Generic interface
interface Box<T> { value: T; }
const numBox: Box<number> = { value: 42 };`,
    pitfall: "Don't use generics just to use them — if the function always returns the same type regardless of input, you don't need a generic. Also: TypeScript infers type params from arguments; explicit annotation is rarely needed.",
    interviewerExpectation: {
      junior: "Know what a generic is and write a simple generic function.",
      mid: "Explain type inference with generics and write generic interfaces/classes.",
      senior: "Discuss generic constraints, conditional types using generics, and covariance/contravariance implications.",
    },
    realWorldUse: "API response wrappers (`Response<T>`). State management utilities. Array/collection utilities. React component generics.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Very High",
    tags: ["generics", "type-parameters", "reusability"],
    followUp: ["How does TypeScript infer generic type parameters?", "When would you explicitly provide a type argument?"],
    related: ["TS010", "TS011", "TS015"],
  },

  {
    id: "TS010",
    file: "typescript",
    tier: "midground",
    topic: "Generics",
    question: "What are generic constraints (`extends`) and why do you need them?",
    answer: "Generic constraints limit what types a type parameter can accept. Without constraints, TypeScript assumes `T` could be anything — you can't access properties on it. Using `T extends SomeType` tells TypeScript that T is at least that type, so you can safely access its members. This keeps code generic while enforcing minimum structure.",
    quickAnswer: "`T extends SomeType` constrains T — TypeScript knows T has at least those properties.",
    example: `// Without constraint — can't access .length
function getLength<T>(x: T): number {
  return x.length; // Error: Property 'length' does not exist on type 'T'
}

// With constraint
function getLength<T extends { length: number }>(x: T): number {
  return x.length; // OK — T is guaranteed to have .length
}
getLength('hello'); // OK
getLength([1, 2, 3]); // OK
getLength(42); // Error — number has no .length

// keyof constraint
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const name = getProperty({ name: 'Alice', age: 30 }, 'name'); // string`,
    pitfall: "Over-constraining defeats the purpose of generics. Under-constraining means you can't safely access properties. The `K extends keyof T` pattern is extremely common and worth memorizing.",
    interviewerExpectation: {
      junior: "Know `extends` constrains the type parameter.",
      mid: "Write constrained generics with `{ length: number }` and `keyof T` patterns.",
      senior: "Discuss multiple constraints (`T extends A & B`), conditional type constraints, and higher-kinded type simulations.",
    },
    realWorldUse: "`getProperty` utilities, type-safe event emitters, API fetch wrappers that require certain response shapes.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["generics", "constraints", "extends", "keyof"],
    followUp: ["What is `keyof T` and how does it work with generics?", "Can you have multiple constraints on a generic?"],
    related: ["TS009", "TS011"],
  },

  {
    id: "TS011",
    file: "typescript",
    tier: "midground",
    topic: "Generics",
    question: "What is `keyof` and what is `typeof` in the type system?",
    answer: "`keyof T` produces a union of all keys of type T as string literal types. `typeof x` in type position extracts the type of a value `x` — not to be confused with JavaScript's runtime `typeof`. Together they're powerful: `keyof typeof obj` gets the keys of a plain object literal as a union of string literals.",
    quickAnswer: "`keyof T` = union of T's keys. `typeof x` in type context = the type of value x.",
    example: `interface User { id: number; name: string; email: string; }

type UserKeys = keyof User; // "id" | "name" | "email"

// typeof in type position
const config = { host: 'localhost', port: 3000 };
type Config = typeof config; // { host: string; port: number }

// Combined
const STATUS = { active: 1, inactive: 0, banned: 2 } as const;
type StatusKey = keyof typeof STATUS; // "active" | "inactive" | "banned"
type StatusVal = typeof STATUS[StatusKey]; // 1 | 0 | 2

// Generic lookup
function pluck<T, K extends keyof T>(arr: T[], key: K): T[K][] {
  return arr.map(item => item[key]);
}`,
    pitfall: "`typeof` at runtime (JS) returns `'string'`, `'number'`, etc. `typeof` in type position (TS) extracts the shape. Easy to confuse. Also: `keyof any` = `string | number | symbol`.",
    interviewerExpectation: {
      junior: "Know `keyof` produces a union of property names.",
      mid: "Use `keyof typeof` for object literals, write `pluck`-style generics.",
      senior: "Explain indexed access types (`T[K]`), distributive keyof, and using `keyof` in mapped types.",
    },
    realWorldUse: "Type-safe object accessors, translation key systems (`t('errors.notFound')`), form field validation schemas.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["keyof", "typeof", "indexed-access", "generics"],
    followUp: ["What is an indexed access type `T[K]`?", "What does `keyof any` evaluate to?"],
    related: ["TS009", "TS010", "TS031"],
  },

  {
    id: "TS012",
    file: "typescript",
    tier: "midground",
    topic: "Generics",
    question: "What is the `infer` keyword in conditional types?",
    answer: "`infer` declares a type variable to be inferred by TypeScript within the `extends` clause of a conditional type. It lets you extract parts of a type — like the return type of a function, the element type of an array, or the resolved type of a Promise — without knowing the concrete type upfront.",
    quickAnswer: "`infer T` inside a conditional type tells TypeScript to extract and capture that type into `T`.",
    example: `// Extract return type of any function
type ReturnType<T> = T extends (...args: any[]) => infer R ? R : never;
type N = ReturnType<() => number>; // number

// Extract Promise's resolved type
type Awaited<T> = T extends Promise<infer U> ? U : T;
type S = Awaited<Promise<string>>; // string

// Extract array element type
type ElementType<T> = T extends (infer E)[] ? E : never;
type Num = ElementType<number[]>; // number

// Extract first argument
type FirstArg<T> = T extends (first: infer F, ...rest: any[]) => any ? F : never;
type Str = FirstArg<(s: string, n: number) => void>; // string`,
    pitfall: "`infer` only works in the `extends` clause of a conditional type — not elsewhere. Multiple `infer` positions in the same branch collect the union of all matched types.",
    interviewerExpectation: {
      junior: "Know `infer` exists and extracts a type from a structure.",
      mid: "Write a custom `ReturnType` or `ElementType` using `infer`.",
      senior: "Discuss multiple `infer` in a single conditional, covariant/contravariant inference positions, and recursive conditional types.",
    },
    realWorldUse: "Building utility types (already built into TS stdlib). Extracting types from third-party API shapes. Type-level programming.",
    estimatedTime: "3–4 min",
    interviewFrequency: "Medium",
    tags: ["infer", "conditional-types", "generics", "advanced"],
    followUp: ["What is `ReturnType<T>` and how is it implemented?", "Can you have multiple `infer` variables in one conditional type?"],
    related: ["TS032", "TS027"],
  },

  // ── Type Narrowing ────────────────────────────────────────────────────────

  {
    id: "TS013",
    file: "typescript",
    tier: "surface",
    topic: "Type Narrowing",
    question: "What is type narrowing in TypeScript?",
    answer: "Type narrowing is TypeScript's ability to refine a broader type to a more specific type based on runtime checks. When you write `if (typeof x === 'string')`, TypeScript narrows `x` to `string` inside that block. Narrowing guards include: `typeof`, `instanceof`, `in` operator, equality checks, truthiness checks, and custom type predicates. TypeScript's control flow analysis tracks narrowed types through branches.",
    quickAnswer: "Narrowing = TypeScript refining a broad type to specific type based on runtime checks like `typeof`, `instanceof`, `in`.",
    example: `function process(value: string | number | null) {
  if (value === null) {
    // value: null
    return 'nothing';
  }
  if (typeof value === 'string') {
    // value: string
    return value.toUpperCase();
  }
  // value: number (only remaining possibility)
  return value.toFixed(2);
}

// instanceof
function handle(err: Error | string) {
  if (err instanceof Error) {
    console.log(err.message); // err: Error
  } else {
    console.log(err); // err: string
  }
}`,
    pitfall: "Narrowing doesn't persist across async boundaries or function calls — TypeScript re-widens after a callback. Narrowing in one branch doesn't affect sibling branches.",
    interviewerExpectation: {
      junior: "Know that `typeof` and `instanceof` narrow types inside `if` blocks.",
      mid: "Explain control flow analysis and how TypeScript tracks narrowing through branches.",
      senior: "Discuss narrowing limitations (async, callbacks), discriminated unions as the best narrowing pattern, and assertion functions.",
    },
    realWorldUse: "Handling union return types from APIs. Differentiating between error types. Processing form values that might be string or number.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Very High",
    tags: ["narrowing", "type-guards", "control-flow", "typeof", "instanceof"],
    followUp: ["What is a type predicate and how is it different from a regular type guard?", "Does narrowing work across function calls?"],
    related: ["TS014", "TS015", "TS018"],
  },

  {
    id: "TS014",
    file: "typescript",
    tier: "midground",
    topic: "Type Narrowing",
    question: "What is a discriminated union and how does it enable type narrowing?",
    answer: "A discriminated union (also called tagged union) is a union of object types where each member has a common *discriminant* property with a unique literal type. TypeScript uses that literal property to narrow to the specific member. It's the most robust narrowing pattern for complex state because: TypeScript fully narrows, exhaustiveness checking works, and adding a new variant causes compile errors in all unhandled switches.",
    quickAnswer: "Discriminated union = union of types sharing a literal discriminant field. TypeScript narrows based on that field's value.",
    example: `type LoadingState = { status: 'loading' };
type SuccessState = { status: 'success'; data: string[] };
type ErrorState   = { status: 'error'; message: string };

type State = LoadingState | SuccessState | ErrorState;

function render(state: State) {
  switch (state.status) {
    case 'loading': return 'Loading...';
    case 'success': return state.data.join(', '); // state: SuccessState
    case 'error':   return state.message;          // state: ErrorState
    default: {
      const _exhaustive: never = state; // compile error if new variant added
      return _exhaustive;
    }
  }
}`,
    pitfall: "The discriminant must be a *literal* type — `string` as the discriminant type won't narrow because all variants match. The discriminant property must be present in every member of the union.",
    interviewerExpectation: {
      junior: "Explain what a discriminant property is and show narrowing in a switch.",
      mid: "Implement a full discriminated union with exhaustiveness check.",
      senior: "Discuss patterns where discriminated unions replace class hierarchies, and how to model complex state machines.",
    },
    realWorldUse: "Redux action types. API response variants (loading/success/error). Form validation state. WebSocket message types.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["discriminated-union", "narrowing", "exhaustiveness", "never"],
    followUp: ["What makes a property a valid discriminant?", "How do you ensure exhaustiveness in a discriminated union switch?"],
    related: ["TS013", "TS021", "TS002"],
  },

  {
    id: "TS015",
    file: "typescript",
    tier: "midground",
    topic: "Type Narrowing",
    question: "What is a type predicate (`x is T`) and when do you use it?",
    answer: "A type predicate is a return type annotation `paramName is Type` on a function that tells TypeScript: if this function returns `true`, then the parameter is narrowed to `Type` in the calling scope. It's used when TypeScript can't automatically narrow — for example, when the check involves complex logic or external validation.",
    quickAnswer: "`function isString(x: unknown): x is string` — returning `true` tells TypeScript `x` is `string` in the caller.",
    example: `function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isUser(value: unknown): value is { id: number; name: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'name' in value
  );
}

// Usage
function process(data: unknown) {
  if (isUser(data)) {
    console.log(data.id, data.name); // data: { id: number; name: string }
  }
}

// Filter with predicate
const mixed: (string | null)[] = ['a', null, 'b', null];
const strings = mixed.filter((x): x is string => x !== null);
// strings: string[]`,
    pitfall: "TypeScript trusts you — if your predicate function has a bug (returns `true` for the wrong types), TypeScript won't catch it. The predicate is a *claim*, not a verification. This is a runtime-correctness responsibility on the developer.",
    interviewerExpectation: {
      junior: "Know type predicates exist and how to write a simple one.",
      mid: "Use predicates with `.filter()` to get narrowed arrays, and write predicates for complex object validation.",
      senior: "Discuss when predicates become unsafe (claiming wrong types), assertion functions as an alternative, and `satisfies` for validation without assertion.",
    },
    realWorldUse: "JSON parsing and validation. Array filtering (`arr.filter((x): x is User => isUser(x))`). Third-party data validation (zod-style).",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["type-predicate", "is", "narrowing", "type-guard"],
    followUp: ["What's the difference between a type predicate and a type assertion?", "How do assertion functions differ from type predicates?"],
    related: ["TS013", "TS007"],
  },

  {
    id: "TS016",
    file: "typescript",
    tier: "midground",
    topic: "Type Narrowing",
    question: "How does the `in` operator narrow types?",
    answer: "The `in` operator checks if a property exists on an object and TypeScript uses it as a narrowing guard. `'property' in x` narrows `x` to types in the union that have that property. It's useful when types don't share a common discriminant literal but do have different property names.",
    quickAnswer: "`'prop' in obj` narrows obj to union members that have `prop`.",
    example: `type Cat = { meow: () => void };
type Dog = { bark: () => void };

function makeSound(animal: Cat | Dog) {
  if ('meow' in animal) {
    animal.meow(); // animal: Cat
  } else {
    animal.bark(); // animal: Dog
  }
}

// Also narrows optional vs required
type Admin = { role: 'admin'; permissions: string[] };
type User  = { role: 'user' };

function handle(u: Admin | User) {
  if ('permissions' in u) {
    console.log(u.permissions); // u: Admin
  }
}`,
    pitfall: "`in` only narrows based on property *existence*, not property *type*. If both union members have the property, narrowing won't distinguish them. Also: `in` can't check properties on primitives (use `typeof` first).",
    interviewerExpectation: {
      junior: "Know `in` can be used as a type guard.",
      mid: "Use `in` to distinguish union members by unique properties.",
      senior: "Compare `in` narrowing with discriminated unions — when `in` is a design smell (a proper discriminant literal is more robust).",
    },
    realWorldUse: "Legacy code without discriminant properties. Checking optional vs required object shapes. Third-party type narrowing.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["in-operator", "narrowing", "type-guard"],
    followUp: ["When would you prefer `in` over a discriminated union?", "Can `in` narrow based on property type?"],
    related: ["TS013", "TS014"],
  },

  {
    id: "TS017",
    file: "typescript",
    tier: "midground",
    topic: "Type Narrowing",
    question: "How does TypeScript use `never` for exhaustiveness checking?",
    answer: "After narrowing through all possible variants of a union, the remaining type should be `never` — because there's nothing left. Assigning to a `never` variable causes a compile error if there's any unhandled case. This pattern ensures that when someone adds a new variant to a union, every exhaustive switch breaks at compile time.",
    quickAnswer: "Assign to `never` in the default branch — TypeScript errors if any variant is unhandled.",
    example: `type Shape = { kind: 'circle'; radius: number }
           | { kind: 'square'; side: number }
           | { kind: 'triangle'; base: number; height: number };

function area(s: Shape): number {
  switch (s.kind) {
    case 'circle':   return Math.PI * s.radius ** 2;
    case 'square':   return s.side ** 2;
    case 'triangle': return 0.5 * s.base * s.height;
    default:
      // If Shape gains a new variant, this line errors:
      const _: never = s;
      throw new Error('Unhandled shape');
  }
}

// Helper function approach
function assertNever(x: never): never {
  throw new Error('Unexpected value: ' + x);
}`,
    pitfall: "This only works if the union is closed (all variants known at compile time). Open unions or `any` bypass it. Also: throwing vs returning `never` — both work, but throwing is safer at runtime.",
    interviewerExpectation: {
      junior: "Know that `never` means unreachable and can be used for default case.",
      mid: "Implement exhaustiveness check with `never` in a discriminated union switch.",
      senior: "Discuss `assertNever` pattern, when this pattern breaks down (open unions, `any`), and alternatives like mapped type pattern matching.",
    },
    realWorldUse: "Redux reducers. Event handler dispatchers. Shape/variant processing in data pipelines.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["never", "exhaustiveness", "discriminated-union", "narrowing"],
    followUp: ["What happens if you add a new variant to the union without updating the switch?", "What is the `assertNever` pattern?"],
    related: ["TS003", "TS014"],
  },

  // ── Utility Types ─────────────────────────────────────────────────────────

  {
    id: "TS018",
    file: "typescript",
    tier: "surface",
    topic: "Utility Types",
    question: "What are `Partial<T>`, `Required<T>`, `Readonly<T>`?",
    answer: "`Partial<T>` makes all properties of T optional. `Required<T>` makes all optional properties required. `Readonly<T>` makes all properties readonly. All three are mapped types that transform an existing type — they don't modify the original.",
    quickAnswer: "`Partial` = all optional. `Required` = all required. `Readonly` = all readonly. All derived from the same type T.",
    example: `interface User {
  id: number;
  name: string;
  email?: string;
}

type PartialUser  = Partial<User>;  // all optional
type RequiredUser = Required<User>; // email now required
type FrozenUser   = Readonly<User>; // no mutation allowed

// Common use: update functions accept partial data
function updateUser(id: number, changes: Partial<User>) {}
updateUser(1, { name: 'Alice' }); // only send changed fields

// Implementation (how they're built):
type MyPartial<T> = { [K in keyof T]?: T[K] };
type MyRequired<T> = { [K in keyof T]-?: T[K] }; // -? removes optional
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };`,
    pitfall: "All three are *shallow* — `Partial<{ a: { b: string } }>` makes `a` optional but not `b`. Deep versions require recursive types. `Readonly` also only freezes the type, not the runtime object.",
    interviewerExpectation: {
      junior: "Know what each does and when to use them.",
      mid: "Implement them using mapped types, understand shallow vs deep.",
      senior: "Write deep versions, discuss `-?` and `-readonly` modifiers in mapped types.",
    },
    realWorldUse: "`Partial` for PATCH request bodies. `Required` for validated form data. `Readonly` for frozen config objects.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Very High",
    tags: ["Partial", "Required", "Readonly", "utility-types", "mapped-types"],
    followUp: ["How would you make all properties deeply optional?", "What does `-?` mean in a mapped type?"],
    related: ["TS019", "TS031"],
  },

  {
    id: "TS019",
    file: "typescript",
    tier: "surface",
    topic: "Utility Types",
    question: "What are `Pick<T, K>` and `Omit<T, K>`?",
    answer: "`Pick<T, K>` creates a type with only the specified keys K from T. `Omit<T, K>` creates a type with all keys of T *except* K. They're complementary — use `Pick` when you want a small subset, `Omit` when you want everything except a few fields.",
    quickAnswer: "`Pick` selects specific keys. `Omit` removes specific keys. Both derive from an existing type.",
    example: `interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  createdAt: Date;
}

type UserPublic = Omit<User, 'password'>; // everything except password
type UserSummary = Pick<User, 'id' | 'name'>; // only id and name

// Implementation
type MyPick<T, K extends keyof T> = { [P in K]: T[P] };
type MyOmit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;

// Common pattern: component props without certain event handlers
type ButtonBase = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'>;`,
    pitfall: "`Pick` requires K to be valid keys of T — TypeScript checks this. `Omit` doesn't — you can omit a non-existent key and TypeScript may not error in all versions. Also: `Omit` doesn't preserve required/optional status if used with complex generics.",
    interviewerExpectation: {
      junior: "Know Pick selects and Omit removes. Use them in type transformations.",
      mid: "Implement both using mapped types and Exclude.",
      senior: "Discuss `Omit` quirks with union types (Omit distributes differently than expected), and when to use `Pick`+`Partial` for update patterns.",
    },
    realWorldUse: "API response types (omit server-only fields). Component prop types (pick what you expose). DTO transformations.",
    estimatedTime: "2 min",
    interviewFrequency: "Very High",
    tags: ["Pick", "Omit", "utility-types"],
    followUp: ["How is `Omit` implemented internally?", "What's the difference between `Omit` and `Exclude`?"],
    related: ["TS018", "TS020"],
  },

  {
    id: "TS020",
    file: "typescript",
    tier: "surface",
    topic: "Utility Types",
    question: "What is `Record<K, V>` and when do you use it?",
    answer: "`Record<K, V>` creates an object type where all keys are of type K and all values are of type V. K must be a valid key type (`string | number | symbol` or a union of literals). It's cleaner than writing `{ [key: string]: V }` (index signature) and provides better key type safety when K is a union of literals.",
    quickAnswer: "`Record<K, V>` = object with keys of type K and values of type V.",
    example: `// String-keyed record
const scores: Record<string, number> = { alice: 95, bob: 87 };

// Literal key union — enforces all keys present
type Tier = 'surface' | 'midground' | 'bedrock';
const tierLabels: Record<Tier, string> = {
  surface: 'Easy',
  midground: 'Medium',
  bedrock: 'Hard',
  // missing a key = compile error
};

// Dynamic lookup table
type HttpStatus = 200 | 400 | 401 | 404 | 500;
const messages: Record<HttpStatus, string> = {
  200: 'OK', 400: 'Bad Request', 401: 'Unauthorized',
  404: 'Not Found', 500: 'Server Error',
};

// Implementation
type MyRecord<K extends keyof any, V> = { [P in K]: V };`,
    pitfall: "`Record<string, V>` is essentially an index signature — keys are unchecked. `Record<LiteralUnion, V>` is the powerful form: TypeScript ensures all keys in the union are present.",
    interviewerExpectation: {
      junior: "Know `Record` creates object types with typed keys and values.",
      mid: "Use `Record` with literal unions to enforce completeness. Know it's equivalent to an index signature for `string` keys.",
      senior: "Discuss `Record` vs `Map<K,V>`, exhaustiveness guarantees with literal key unions, and combining `Record` with `Partial` for optional keyed objects.",
    },
    realWorldUse: "Translation dictionaries, route maps, score boards, color scheme mappings, HTTP status lookup tables.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["Record", "utility-types", "index-signature"],
    followUp: ["What's the difference between `Record<string, V>` and `{ [key: string]: V }`?", "When would you use `Record` with a union of literals?"],
    related: ["TS019", "TS031"],
  },

  {
    id: "TS021",
    file: "typescript",
    tier: "midground",
    topic: "Utility Types",
    question: "What are `Exclude<T, U>`, `Extract<T, U>`, and `NonNullable<T>`?",
    answer: "`Exclude<T, U>` removes from union T all types assignable to U. `Extract<T, U>` keeps only those in T that are assignable to U. `NonNullable<T>` is shorthand for `Exclude<T, null | undefined>`. These operate on union members, not object properties — contrast with `Pick`/`Omit` which operate on object keys.",
    quickAnswer: "`Exclude` removes union members. `Extract` keeps only matching members. `NonNullable` removes null/undefined.",
    example: `type T = string | number | boolean | null | undefined;

type NoNull = NonNullable<T>; // string | number | boolean
type OnlyStrNum = Extract<T, string | number>; // string | number
type NoStrNum = Exclude<T, string | number>; // boolean | null | undefined

// Exclude from string literal union
type Events = 'click' | 'focus' | 'blur' | 'submit';
type NonFocus = Exclude<Events, 'focus' | 'blur'>; // 'click' | 'submit'

// Extract matching object shapes
type Items = { type: 'A'; val: number } | { type: 'B'; val: string } | { type: 'A'; extra: boolean };
type AItems = Extract<Items, { type: 'A' }>; // both 'A' variants`,
    pitfall: "`Exclude` distributes over the *first* argument (the union), not the second. If T is not a union, `Exclude` still works but may not do what you expect. Don't confuse with `Omit` — `Omit` removes *properties*, `Exclude` removes *union members*.",
    interviewerExpectation: {
      junior: "Distinguish `Exclude`/`Extract` from `Pick`/`Omit`.",
      mid: "Use them to filter union types, implement `NonNullable`.",
      senior: "Discuss distributive conditional types (why `Exclude` distributes), and build custom distributive utilities.",
    },
    realWorldUse: "Filtering event type unions. Removing null/undefined from API response types. Deriving subsets of action type unions in Redux.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Medium",
    tags: ["Exclude", "Extract", "NonNullable", "utility-types", "union"],
    followUp: ["How is `Exclude` implemented?", "What makes conditional types distributive?"],
    related: ["TS002", "TS019", "TS032"],
  },

  {
    id: "TS022",
    file: "typescript",
    tier: "midground",
    topic: "Utility Types",
    question: "What are `ReturnType<T>`, `Parameters<T>`, and `Awaited<T>`?",
    answer: "`ReturnType<T>` extracts the return type of a function type T. `Parameters<T>` extracts the parameter types as a tuple. `Awaited<T>` recursively unwraps Promise types to get the resolved value type. All three are built on conditional types and `infer`.",
    quickAnswer: "`ReturnType` = function's return type. `Parameters` = function's args as tuple. `Awaited` = unwraps Promise<T> → T.",
    example: `function fetchUser(id: number): Promise<{ name: string; age: number }> {
  return fetch(\`/users/\${id}\`).then(r => r.json());
}

type FetchReturn = ReturnType<typeof fetchUser>;
// Promise<{ name: string; age: number }>

type FetchParams = Parameters<typeof fetchUser>;
// [id: number]

type ResolvedUser = Awaited<ReturnType<typeof fetchUser>>;
// { name: string; age: number }

// Inferring from third-party libraries
type RouterParams = Parameters<typeof router.navigate>;

// Implementation (simplified):
type ReturnType<T> = T extends (...args: any) => infer R ? R : never;
type Parameters<T> = T extends (...args: infer P) => any ? P : never;`,
    pitfall: "`ReturnType` of an overloaded function returns the *last* overload's return type. `Parameters` of an overloaded function similarly gets the last signature. This can be surprising.",
    interviewerExpectation: {
      junior: "Know these utility types exist and what they extract.",
      mid: "Use them to derive types from existing functions without duplication.",
      senior: "Discuss overload quirks, use `Parameters` for type-safe `apply`/`call` wrappers, and build custom `AsyncReturnType`.",
    },
    realWorldUse: "Typing Redux thunks without explicit types. Wrapping library functions with the same signature. Deriving prop types from factory functions.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Medium",
    tags: ["ReturnType", "Parameters", "Awaited", "utility-types", "infer"],
    followUp: ["How would you write `ReturnType` from scratch?", "What does `Awaited` do with non-Promise types?"],
    related: ["TS012", "TS032"],
  },

  // ── Advanced Types ────────────────────────────────────────────────────────

  {
    id: "TS023",
    file: "typescript",
    tier: "midground",
    topic: "Advanced Types",
    question: "What are mapped types and how do they work?",
    answer: "Mapped types create new types by iterating over the keys of an existing type. The syntax `{ [K in keyof T]: ... }` loops over every key K of T and applies a transformation. You can add/remove optional (`?`), readonly modifiers, and transform value types. All built-in utility types (`Partial`, `Required`, `Readonly`, `Pick`, `Record`) are implemented as mapped types.",
    quickAnswer: "`{ [K in keyof T]: NewType }` — loops over T's keys and transforms them.",
    example: `// Make all values nullable
type Nullable<T> = { [K in keyof T]: T[K] | null };

// Make all values into getters
type Getters<T> = { [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K] };

interface User { id: number; name: string; }
type UserGetters = Getters<User>;
// { getId: () => number; getName: () => string; }

// Adding/removing modifiers
type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

// Key remapping with 'as' (TS 4.1+)
type EventMap<T> = {
  [K in keyof T as \`on\${Capitalize<string & K>}\`]: (val: T[K]) => void;
};`,
    pitfall: "Key remapping with `as` can produce `never` keys if the expression evaluates to `never` — those keys are dropped. Mapped types are always homomorphic (preserving optional/readonly) when using `keyof T`; non-homomorphic when using `in keyof any` or `Record`.",
    interviewerExpectation: {
      junior: "Understand the syntax and that utility types use mapped types.",
      mid: "Write custom mapped types, add/remove modifiers (`-?`, `-readonly`).",
      senior: "Use key remapping (`as`), template literal keys, recursive mapped types, and distinguish homomorphic from non-homomorphic mapped types.",
    },
    realWorldUse: "Form schema derivation. Event handler type generation. API response transformation. Deep readonly/partial utilities.",
    estimatedTime: "3–4 min",
    interviewFrequency: "High",
    tags: ["mapped-types", "keyof", "utility-types", "advanced"],
    followUp: ["What does `-?` do in a mapped type?", "What is key remapping in mapped types?"],
    related: ["TS011", "TS018", "TS032"],
  },

  {
    id: "TS024",
    file: "typescript",
    tier: "midground",
    topic: "Advanced Types",
    question: "What are conditional types and how do you use them?",
    answer: "Conditional types select a type based on a type-level condition: `T extends U ? X : Y`. If T is assignable to U, the type resolves to X; otherwise Y. When T is a union, conditional types are *distributive* by default — they apply to each union member separately and union the results. Conditional types enable powerful type transformations and are the foundation of utility types like `Exclude`, `Extract`, `ReturnType`.",
    quickAnswer: "`T extends U ? X : Y` — resolves to X or Y based on whether T is assignable to U.",
    example: `// Basic conditional
type IsString<T> = T extends string ? true : false;
type A = IsString<string>; // true
type B = IsString<number>; // false

// Distributive — applied to each union member
type IsStringDist<T> = T extends string ? 'yes' : 'no';
type C = IsStringDist<string | number>; // 'yes' | 'no'

// Non-distributive (wrap in tuple to prevent)
type IsStringND<T> = [T] extends [string] ? 'yes' : 'no';
type D = IsStringND<string | number>; // 'no' (whole union checked)

// With infer
type UnpackPromise<T> = T extends Promise<infer U> ? U : T;
type E = UnpackPromise<Promise<string>>; // string
type F = UnpackPromise<number>; // number`,
    pitfall: "Distributivity only happens when T is a *bare* type parameter. Wrapping in `[T]` or `T[]` disables distribution. Also: conditional types can cause the compiler to defer resolution ('unknown' types) when TypeScript can't resolve them statically.",
    interviewerExpectation: {
      junior: "Know the ternary syntax and basic usage.",
      mid: "Understand distributivity and use `infer` in conditional types.",
      senior: "Control distributivity with tuple wrapping, build recursive conditional types, and discuss deferred/lazy resolution in generics.",
    },
    realWorldUse: "Implementing utility types. Conditional prop types in React (e.g., required prop only when another is provided). Type-level string manipulation.",
    estimatedTime: "3–4 min",
    interviewFrequency: "High",
    tags: ["conditional-types", "extends", "distributive", "infer"],
    followUp: ["What makes a conditional type distributive?", "How do you prevent distributivity?"],
    related: ["TS012", "TS023", "TS021"],
  },

  {
    id: "TS025",
    file: "typescript",
    tier: "midground",
    topic: "Advanced Types",
    question: "What are template literal types?",
    answer: "Template literal types (TS 4.1+) use backtick syntax in the type system to create new string types by combining string literal types. They follow the same syntax as JavaScript template literals but operate at the type level. Combined with mapped types and `Capitalize`/`Uncapitalize`/`Uppercase`/`Lowercase` intrinsic string utilities, they enable generating typed string patterns.",
    quickAnswer: "Template literal types: `` `on${Capitalize<string & K>}` `` — build string types with interpolation.",
    example: `type EventName = 'click' | 'focus' | 'blur';
type HandlerName = \`on\${Capitalize<EventName>}\`;
// 'onClick' | 'onFocus' | 'onBlur'

// Route pattern
type Routes = '/users' | '/posts' | '/comments';
type ApiRoute = \`/api\${Routes}\`;
// '/api/users' | '/api/posts' | '/api/comments'

// Combined with mapped types for event handler object
type Handlers<T extends string> = {
  [K in T as \`on\${Capitalize<K>}\`]?: () => void;
};
type ClickHandlers = Handlers<'click' | 'focus'>;
// { onClick?: () => void; onFocus?: () => void }

// CSS property-style
type Side = 'top' | 'right' | 'bottom' | 'left';
type PaddingProps = \`padding-\${Side}\`;`,
    pitfall: "Template literal types work on string literal unions — if any interpolated type is `string` (not a literal union), the result is just `string`. Also: excessive use creates unreadable type signatures.",
    interviewerExpectation: {
      junior: "Know template literal types exist and the basic syntax.",
      mid: "Use them with mapped types for event handler generation.",
      senior: "Combine with `infer` to parse/split string types, generate API schemas, type-safe internationalization keys.",
    },
    realWorldUse: "Type-safe event names, i18n key paths (`'errors.notFound'`), CSS-in-JS property names, generated accessor names.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Medium",
    tags: ["template-literal-types", "string-types", "advanced"],
    followUp: ["What intrinsic string utilities does TypeScript provide?", "How do template literal types combine with `infer`?"],
    related: ["TS023", "TS004"],
  },

  {
    id: "TS026",
    file: "typescript",
    tier: "midground",
    topic: "Advanced Types",
    question: "What is the `satisfies` operator?",
    answer: "`satisfies` (TS 4.9+) validates that a value conforms to a type without widening the value's inferred type. Unlike `as Type` (loses specificity) or `: Type` annotation (widens to the annotated type), `satisfies` checks the type but keeps the most precise inferred type. It's 'check this matches the shape, but remember the specific values'.",
    quickAnswer: "`satisfies T` validates value matches T but preserves the inferred (precise) type — unlike `: T` which widens.",
    example: `type ColorMap = Record<string, string | number[]>;

// With annotation — widens to string | number[]
const palette: ColorMap = {
  red: '#ff0000',
  green: [0, 255, 0],
};
palette.red.toUpperCase(); // Error — type is string | number[]

// With satisfies — validates but keeps precise type
const palette2 = {
  red: '#ff0000',
  green: [0, 255, 0],
} satisfies ColorMap;
palette2.red.toUpperCase(); // OK — type is still string
palette2.green.map(n => n * 2); // OK — type is still number[]

// Also catches invalid values
const bad = {
  red: true, // Error: boolean not assignable to string | number[]
} satisfies ColorMap;`,
    pitfall: "`satisfies` doesn't change the runtime behavior. It only affects compile-time type checking. It's particularly useful when the value type needs to be more precise than the constraint type.",
    interviewerExpectation: {
      junior: "Know `satisfies` exists as a newer operator.",
      mid: "Explain the difference from type annotation and `as`.",
      senior: "Know specific use cases: config objects, object literals where you need both validation and precise inference.",
    },
    realWorldUse: "Config objects that must match an interface but retain specific literal types. Router config, theme config, i18n dictionaries.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Medium",
    tags: ["satisfies", "type-checking", "inference"],
    followUp: ["When would you use `satisfies` over a type annotation?", "What's the difference between `satisfies` and `as`?"],
    related: ["TS007", "TS004"],
  },

  // ── Classes & OOP ─────────────────────────────────────────────────────────

  {
    id: "TS027",
    file: "typescript",
    tier: "surface",
    topic: "Classes & OOP",
    question: "What are access modifiers in TypeScript classes (`public`, `private`, `protected`)?",
    answer: "`public` — accessible anywhere (default). `private` — accessible only within the declaring class. `protected` — accessible within the declaring class and subclasses. TypeScript also supports `#name` (ECMAScript private fields) which are truly private at runtime, unlike `private` which is only compile-time. `readonly` can combine with access modifiers.",
    quickAnswer: "`public` = everyone. `private` = class only. `protected` = class + subclasses. `#field` = truly private at runtime.",
    example: `class Animal {
  public name: string;      // accessible everywhere
  protected age: number;    // accessible in Animal + subclasses
  private _secret: string;  // only in Animal
  #id: number;              // true runtime private (ES2022)

  constructor(name: string, age: number) {
    this.name = name;
    this.age = age;
    this._secret = 'shh';
    this.#id = Math.random();
  }
}

class Dog extends Animal {
  bark() {
    console.log(this.name);    // OK — public
    console.log(this.age);     // OK — protected
    console.log(this._secret); // Error — private
  }
}

// Parameter shorthand
class Point {
  constructor(
    public x: number,
    private y: number,
    protected z: number
  ) {} // auto-assigns as class properties
}`,
    pitfall: "TypeScript `private` is *structural* — two classes with the same shape but different `private` fields are still assignable (structurally compatible). ECMAScript `#` fields are truly isolated. Also: `private` doesn't protect from `as any` casts.",
    interviewerExpectation: {
      junior: "Know the three modifiers and their scopes.",
      mid: "Explain parameter shorthand in constructors, `readonly` combinations.",
      senior: "Discuss `private` vs `#` (structural vs nominal), encapsulation patterns, and the implications for unit testing private methods.",
    },
    realWorldUse: "Encapsulating internal state in service classes. Factory patterns with protected constructors. Repository pattern with private db connection.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["access-modifiers", "private", "protected", "public", "classes"],
    followUp: ["What's the difference between TypeScript `private` and the `#` ECMAScript private field?", "Can you test private methods in TypeScript?"],
    related: ["TS028", "TS029"],
  },

  {
    id: "TS028",
    file: "typescript",
    tier: "midground",
    topic: "Classes & OOP",
    question: "What is an abstract class and when do you use it?",
    answer: "An abstract class is a class that cannot be instantiated directly — it must be subclassed. It can have abstract methods (declared but not implemented) that subclasses must implement, and concrete methods with implementations shared across subclasses. Abstract classes define a contract for a family of related classes while sharing common behavior. Unlike interfaces, abstract classes can hold state and provide implementations.",
    quickAnswer: "Abstract class = can't instantiate directly, defines methods subclasses must implement, can have shared concrete implementations.",
    example: `abstract class Shape {
  abstract area(): number;  // must implement in subclass
  abstract perimeter(): number;

  // Shared concrete method
  describe(): string {
    return \`Area: \${this.area()}, Perimeter: \${this.perimeter()}\`;
  }
}

class Circle extends Shape {
  constructor(private radius: number) { super(); }
  area() { return Math.PI * this.radius ** 2; }
  perimeter() { return 2 * Math.PI * this.radius; }
}

class Square extends Shape {
  constructor(private side: number) { super(); }
  area() { return this.side ** 2; }
  perimeter() { return 4 * this.side; }
}

// new Shape(); // Error — can't instantiate abstract class
const c = new Circle(5);
console.log(c.describe()); // works via shared method`,
    pitfall: "Abstract classes create a tight inheritance coupling. Prefer composition + interfaces when possible. Also: abstract classes can't be used with `implements` (only `extends`). Interface vs abstract class: use interface when you only need the shape, abstract when you need shared implementation.",
    interviewerExpectation: {
      junior: "Know abstract classes can't be instantiated and define abstract methods.",
      mid: "Compare abstract classes vs interfaces, know when shared implementation justifies abstract class.",
      senior: "Discuss template method pattern, abstract class vs composition, and when TypeScript's structural typing makes abstract classes less necessary.",
    },
    realWorldUse: "Base repository class with shared query methods. Abstract strategy class. Plugin base classes in framework architectures.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Medium",
    tags: ["abstract-class", "inheritance", "OOP", "classes"],
    followUp: ["Can an abstract class implement an interface?", "When would you choose an abstract class over an interface?"],
    related: ["TS027", "TS029"],
  },

  {
    id: "TS029",
    file: "typescript",
    tier: "surface",
    topic: "Classes & OOP",
    question: "What is the difference between `implements` and `extends`?",
    answer: "`extends` = class inheritance — the subclass gets all of the parent's implementation and inherits its type. `implements` = interface conformance — the class must provide its own implementation of all the interface's members; it only gets the type contract, no inherited code. A class can `extend` one class but `implement` multiple interfaces.",
    quickAnswer: "`extends` inherits implementation. `implements` only enforces the type shape — no code inherited.",
    example: `interface Flyable { fly(): void; }
interface Swimmable { swim(): void; }

class Animal {
  eat() { console.log('eating'); }
}

// extends: inherits eat()
// implements: must provide fly() and swim()
class Duck extends Animal implements Flyable, Swimmable {
  fly() { console.log('flying'); }
  swim() { console.log('swimming'); }
  // eat() inherited from Animal
}

// implements with a class (unusual but valid)
class MockDuck implements Duck {
  eat() {}
  fly() {}
  swim() {}
}`,
    pitfall: "When you `implements` an interface, TypeScript doesn't check that you've called `super()` or used the interface's default methods (interfaces don't have them anyway). Also: `implements` only validates type conformance at compile time — no runtime check.",
    interviewerExpectation: {
      junior: "Know the difference: extends = code + type, implements = type only.",
      mid: "Know multiple implements, can implement a class type.",
      senior: "Discuss structural typing implications — a class satisfying an interface doesn't need to explicitly declare `implements`, discuss tradeoffs of explicit vs implicit interface implementation.",
    },
    realWorldUse: "Repository pattern: `class UserRepo implements IUserRepo`. Strategy pattern: `class ConcreteStrategy implements Strategy`. Dependency injection patterns.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["implements", "extends", "interface", "inheritance", "OOP"],
    followUp: ["Can a class implement another class?", "Why might you explicitly write `implements` when TypeScript would infer structural compatibility anyway?"],
    related: ["TS027", "TS001"],
  },

  {
    id: "TS030",
    file: "typescript",
    tier: "surface",
    topic: "Classes & OOP",
    question: "What are enums and how do `const enum` differ from regular `enum`?",
    answer: "Enums define a set of named constants. Regular `enum` compiles to a bidirectional mapping object in JavaScript (you can look up by name and by value). `const enum` is erased entirely at compile time — usages are replaced by their literal values inline. `const enum` produces smaller output but can't be used dynamically (no reverse mapping, can't iterate at runtime). String enums don't get reverse mapping even in regular enums.",
    quickAnswer: "Regular `enum` = JS object with reverse mapping. `const enum` = inlined literals, no runtime object.",
    example: `// Regular enum — generates a JS object
enum Direction { Up = 0, Down, Left, Right }
// Runtime: { Up: 0, 0: 'Up', Down: 1, 1: 'Down', ... }
Direction.Up; // 0
Direction[0]; // 'Up' (reverse lookup)

// Const enum — inlined, no runtime object
const enum Color { Red = 'RED', Green = 'GREEN' }
const c = Color.Red; // compiles to: const c = 'RED'

// String enum — no reverse lookup even in regular enum
enum Status { Active = 'ACTIVE', Inactive = 'INACTIVE' }

// Modern alternative: const object + keyof typeof
const DIRECTION = { Up: 0, Down: 1, Left: 2, Right: 3 } as const;
type Direction2 = typeof DIRECTION[keyof typeof DIRECTION]; // 0|1|2|3`,
    pitfall: "`const enum` breaks with `isolatedModules: true` (used by Babel/esbuild/Vite) because they transpile files individually without type info. Many projects avoid `const enum` for this reason. The `as const` + `keyof typeof` pattern is the modern alternative.",
    interviewerExpectation: {
      junior: "Know enums define named constants and basic syntax.",
      mid: "Explain runtime representation of regular vs const enums, string vs numeric enums.",
      senior: "Discuss `isolatedModules` incompatibility, why `as const` objects are preferred over enums in modern TS codebases.",
    },
    realWorldUse: "Status codes, direction values, event types. Modern code prefers `as const` objects over enums for better tree-shaking and compatibility.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Medium",
    tags: ["enum", "const-enum", "runtime", "as-const"],
    followUp: ["Why do many teams avoid `const enum`?", "What is the `as const` alternative to enums?"],
    related: ["TS004", "TS011"],
  },

  // ── Config & Compilation ──────────────────────────────────────────────────

  {
    id: "TS031",
    file: "typescript",
    tier: "surface",
    topic: "Config & Compilation",
    question: "What does `strict` mode enable in TypeScript?",
    answer: "`strict: true` in tsconfig enables a family of strict type checks: `strictNullChecks` (null/undefined not assignable to non-nullable types), `strictFunctionTypes` (stricter function parameter checking), `strictBindCallApply`, `strictPropertyInitialization` (class properties must be initialized in constructor), `noImplicitAny` (error when TS infers `any`), `noImplicitThis`, and `useUnknownInCatchVariables` (catch errors typed as `unknown` instead of `any`).",
    quickAnswer: "`strict: true` enables all strict checks — most importantly `strictNullChecks` and `noImplicitAny`. Always use it.",
    example: `// Without strictNullChecks:
let s: string = null; // OK — dangerous

// With strictNullChecks:
let s: string = null; // Error
let s2: string | null = null; // OK — explicit

// Without noImplicitAny:
function add(a, b) { return a + b; } // a, b inferred as any — allowed

// With noImplicitAny:
function add(a, b) { return a + b; } // Error — must annotate
function add(a: number, b: number) { return a + b; } // OK

// strictPropertyInitialization:
class Foo {
  name: string; // Error — not initialized
  name2: string = ''; // OK
  name3!: string; // OK — definite assignment assertion
}`,
    pitfall: "Enabling `strict` in an existing project causes many errors. Migrate gradually: enable one flag at a time. `strictPropertyInitialization` is commonly disabled in codebases with dependency injection frameworks.",
    interviewerExpectation: {
      junior: "Know `strict: true` exists and enables safer type checks.",
      mid: "Know which checks it enables and why `strictNullChecks` matters most.",
      senior: "Discuss migration strategy, which flags are most impactful, and when to disable individual flags.",
    },
    realWorldUse: "Every new TypeScript project should start with `strict: true`. Retrofitting it into legacy code is painful but worth it.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["strict", "strictNullChecks", "noImplicitAny", "tsconfig"],
    followUp: ["What is `strictNullChecks` specifically?", "How do you add strict mode to an existing TypeScript project?"],
    related: ["TS032", "TS003"],
  },

  {
    id: "TS032",
    file: "typescript",
    tier: "surface",
    topic: "Config & Compilation",
    question: "What are `.d.ts` declaration files and what are they used for?",
    answer: "Declaration files (`.d.ts`) contain only type information — no implementation. They describe the types of JavaScript code so TypeScript can type-check against it without needing the source. Every npm package with types either ships a `.d.ts` bundle or has types installed via `@types/package`. When you build TypeScript with `declaration: true`, the compiler generates `.d.ts` alongside the JS output. Ambient declarations (`declare module`, `declare global`) live in `.d.ts` files.",
    quickAnswer: "`.d.ts` = type-only files. Describe JS libraries to TypeScript. Generated during build, or written manually for untyped packages.",
    example: `// math.d.ts — describing a JS library
declare function add(a: number, b: number): number;
declare const PI: number;

// Module declaration for untyped package
declare module 'untyped-lib' {
  export function greet(name: string): string;
  export const version: string;
}

// Global augmentation
declare global {
  interface Window {
    analytics: { track: (event: string) => void };
  }
}

// tsconfig.json to generate declarations
// { "compilerOptions": { "declaration": true, "outDir": "dist" } }`,
    pitfall: "Don't write `.d.ts` files for files that have `.ts` source — TypeScript generates them. Only hand-write for untyped JS or to declare global ambient types. Accidentally editing a generated `.d.ts` is a common mistake.",
    interviewerExpectation: {
      junior: "Know `.d.ts` files are type definitions for libraries.",
      mid: "Understand when to write them manually vs generate them, know `@types/` packages.",
      senior: "Discuss `DefinitelyTyped`, `typeRoots`/`types` tsconfig options, module augmentation vs merging, and shipping types in your own library.",
    },
    realWorldUse: "Installing `@types/node`, `@types/react`. Writing ambient types for CSS modules, SVG imports. Publishing typed libraries.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["declaration-files", "d.ts", "ambient", "@types"],
    followUp: ["What is the `@types` scope on npm?", "How do you add types for a CSS module import?"],
    related: ["TS031"],
  },

  {
    id: "TS033",
    file: "typescript",
    tier: "midground",
    topic: "Config & Compilation",
    question: "What are key `tsconfig.json` options — `target`, `module`, `lib`, `paths`?",
    answer: "`target` — which ECMAScript version the output JS targets (`ES5`, `ES2020`, `ESNext`). Affects what syntax gets transpiled vs passed through. `module` — how modules are emitted (`CommonJS` for Node, `ESNext`/`ES2020` for bundlers). `lib` — which built-in type definitions to include (`DOM`, `ES2022`, etc). `paths` — module path aliases for import resolution (paired with `baseUrl`). `isolatedModules: true` — each file must be independently transpilable (required for Babel/esbuild/SWC).",
    quickAnswer: "`target` = JS output version. `module` = module format. `lib` = built-in types. `paths` = import aliases.",
    example: `// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",        // transpile to ES2020 syntax
    "module": "ESNext",        // use ESM import/export
    "lib": ["ES2022", "DOM"],  // include DOM + ES2022 types
    "baseUrl": ".",            // base for paths resolution
    "paths": {
      "@/*": ["./src/*"]       // @/components/Foo → ./src/components/Foo
    },
    "strict": true,
    "isolatedModules": true,   // compatible with Vite/esbuild
    "moduleResolution": "bundler" // TS 5.0+ for bundler-style resolution
  }
}`,
    pitfall: "`target` doesn't affect module system — `module` does. Setting `target: ESNext` with `module: CommonJS` is valid. `paths` in tsconfig only affects TypeScript — bundlers (webpack, Vite) need their own alias config too.",
    interviewerExpectation: {
      junior: "Know `strict`, `target`, and `module` options exist.",
      mid: "Explain each option, know `paths` for alias imports, and `isolatedModules` for bundler compatibility.",
      senior: "Discuss `moduleResolution` modes (`node`, `bundler`, `node16`), dual CJS/ESM output, and how tsconfig extends/references work for monorepos.",
    },
    realWorldUse: "Every TypeScript project. Monorepo tsconfig sharing. Bundler-specific configs (Vite + `isolatedModules`, Next.js tsconfig).",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["tsconfig", "target", "module", "paths", "lib"],
    followUp: ["What is `isolatedModules` and why does Vite need it?", "What does `moduleResolution: 'bundler'` do?"],
    related: ["TS031", "TS032"],
  },

  // ── Function Overloads ────────────────────────────────────────────────────

  {
    id: "TS034",
    file: "typescript",
    tier: "midground",
    topic: "Advanced Types",
    question: "What are function overloads in TypeScript?",
    answer: "Function overloads let you declare multiple signatures for the same function to express that it behaves differently based on argument types. You write multiple overload signatures followed by one implementation signature. The implementation must handle all overload cases. Callers see only the overload signatures — the implementation is hidden.",
    quickAnswer: "Multiple type signatures for one function — different input types produce different output types.",
    example: `// Overload signatures (visible to callers)
function createElement(tag: 'a'): HTMLAnchorElement;
function createElement(tag: 'input'): HTMLInputElement;
function createElement(tag: 'div'): HTMLDivElement;
// Implementation signature (hidden, must be compatible with all above)
function createElement(tag: string): HTMLElement {
  return document.createElement(tag);
}

const anchor = createElement('a'); // type: HTMLAnchorElement
const input  = createElement('input'); // type: HTMLInputElement

// Overloads with different arg counts
function fetch(url: string): Promise<Response>;
function fetch(url: string, options: RequestInit): Promise<Response>;
function fetch(url: string, options?: RequestInit): Promise<Response> {
  return window.fetch(url, options);
}`,
    pitfall: "Overloads are ordered — TypeScript picks the first matching signature. Put more specific overloads before general ones. The implementation signature is NOT in the public API — callers must match one of the declared overload signatures, not the implementation.",
    interviewerExpectation: {
      junior: "Know overloads let a function have different signatures.",
      mid: "Write overloads correctly: signatures first, then implementation. Know implementation is hidden.",
      senior: "Know overload ordering matters, use generic overloads vs conditional return types, and discuss when to prefer union types over overloads.",
    },
    realWorldUse: "`document.createElement`. jQuery-style APIs. Functions with optional object config that changes the return type.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Medium",
    tags: ["function-overloads", "signatures"],
    followUp: ["Why must the implementation signature be broader than all overloads?", "When would you prefer overloads vs a union return type?"],
    related: ["TS009", "TS024"],
  },

  // ── React + TypeScript ────────────────────────────────────────────────────

  {
    id: "TS035",
    file: "typescript",
    tier: "surface",
    topic: "React + TypeScript",
    question: "How do you type React components in TypeScript?",
    answer: "The recommended way is a regular function with an explicit Props interface/type. `React.FC<Props>` (or `React.FunctionComponent<Props>`) was once popular but fell out of favor — it implicitly included `children` (no longer in React 18+) and had issues with generics. Plain function components with explicit return type annotation give cleaner types. For class components, `React.Component<Props, State>`.",
    quickAnswer: "Use plain function + explicit `Props` type. Avoid `React.FC` — it was a legacy convention with known issues.",
    example: `interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
}

// Preferred — plain function
function Button({ label, onClick, disabled = false, variant = 'primary' }: ButtonProps) {
  return (
    <button onClick={onClick} disabled={disabled} className={variant}>
      {label}
    </button>
  );
}

// With explicit return type
function Header({ title }: { title: string }): React.ReactElement {
  return <h1>{title}</h1>;
}

// React.FC — not recommended but you'll see it
const OldButton: React.FC<ButtonProps> = ({ label }) => <button>{label}</button>;`,
    pitfall: "`React.FC` used to add `children?: ReactNode` implicitly (removed in React 18 types). It also makes generic components awkward. Default props (`defaultProps`) don't work well with `React.FC`. Just use plain functions.",
    interviewerExpectation: {
      junior: "Type props with an interface, use it in the function parameter.",
      mid: "Explain why `React.FC` is discouraged, handle optional props with defaults.",
      senior: "Discuss generic components, discriminated union props (conditional required props), and `PropsWithChildren`.",
    },
    realWorldUse: "Every React component in a TypeScript project.",
    estimatedTime: "2 min",
    interviewFrequency: "Very High",
    tags: ["React", "FC", "props", "component-typing"],
    followUp: ["Why was `React.FC` deprecated?", "How do you type a component that conditionally requires props?"],
    related: ["TS036", "TS037", "TS038"],
  },

  {
    id: "TS036",
    file: "typescript",
    tier: "surface",
    topic: "React + TypeScript",
    question: "How do you type event handlers in React TypeScript?",
    answer: "React events use `React.SyntheticEvent` subtypes. The most common are `React.ChangeEvent<T>`, `React.MouseEvent<T>`, `React.FormEvent<T>`, `React.KeyboardEvent<T>`. The type parameter T is the HTML element type. For inline handlers TypeScript infers the type automatically. For extracted handlers you must annotate explicitly.",
    quickAnswer: "`React.ChangeEvent<HTMLInputElement>` for inputs, `React.MouseEvent<HTMLButtonElement>` for clicks, etc.",
    example: `// Inline — TypeScript infers types
<input onChange={e => console.log(e.target.value)} />

// Extracted handler — must annotate
function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
  console.log(e.target.value);
}

function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  // process form
}

function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
  e.currentTarget.disabled = true;
}

function handleKey(e: React.KeyboardEvent<HTMLInputElement>) {
  if (e.key === 'Enter') submit();
}

// For custom components — just use a function type
type OnChangeHandler = (value: string) => void;`,
    pitfall: "`e.target` gives the element that fired the event. `e.currentTarget` gives the element the handler is on. For inputs, `e.target.value` works fine. For non-standard inputs (custom components), define your own callback type instead of using React's SyntheticEvent.",
    interviewerExpectation: {
      junior: "Know `ChangeEvent`, `MouseEvent`, `FormEvent` with their element type params.",
      mid: "Handle complex event scenarios — keyboard events, form submission, target vs currentTarget.",
      senior: "Build type-safe custom event systems, compound components with shared event handling, forwarded refs with event types.",
    },
    realWorldUse: "Every React form component. Click handlers. Keyboard navigation.",
    estimatedTime: "2 min",
    interviewFrequency: "Very High",
    tags: ["React", "events", "ChangeEvent", "SyntheticEvent"],
    followUp: ["What's the difference between `e.target` and `e.currentTarget`?", "How do you type a custom component's onChange prop?"],
    related: ["TS035", "TS037"],
  },

  {
    id: "TS037",
    file: "typescript",
    tier: "midground",
    topic: "React + TypeScript",
    question: "How do you type `useRef` in TypeScript?",
    answer: "`useRef` has two uses: holding a DOM reference and holding a mutable value. For DOM refs: `useRef<HTMLElement>(null)` — initial value must be `null`, TypeScript knows the ref.current might be null. For mutable values: `useRef<Type>(initialValue)` — ref.current is mutable and always defined. The difference in the overloads: `null` initial value → `RefObject<T>` (readonly current, nullable). Non-null initial value → `MutableRefObject<T>` (writable current).",
    quickAnswer: "DOM ref: `useRef<HTMLInputElement>(null)`. Mutable value: `useRef<number>(0)`. Initial value determines the overload.",
    example: `// DOM ref — null initial value
const inputRef = useRef<HTMLInputElement>(null);
// inputRef: RefObject<HTMLInputElement> — current is readonly and nullable

useEffect(() => {
  inputRef.current?.focus(); // optional chaining — may be null
}, []);

// Mutable value — non-null initial value
const countRef = useRef<number>(0);
// countRef: MutableRefObject<number> — current is writable

function increment() {
  countRef.current += 1; // OK — mutable
}

// Forwarding refs — useImperativeHandle
const Input = forwardRef<HTMLInputElement, InputProps>((props, ref) => {
  return <input ref={ref} {...props} />;
});`,
    pitfall: "Forgetting the `null` initial value for DOM refs — `useRef<HTMLInputElement>()` (undefined) gives a different overload that's not compatible with `ref={inputRef}`. TypeScript will error. Always initialize DOM refs with `null`.",
    interviewerExpectation: {
      junior: "Know `useRef<HTMLInputElement>(null)` for DOM refs.",
      mid: "Explain the two overloads (DOM ref vs mutable value), null vs non-null initial value difference.",
      senior: "Type `forwardRef`, `useImperativeHandle`, and know when to use refs vs state.",
    },
    realWorldUse: "Focus management, scroll position tracking, third-party library integration (charts, maps), animation refs.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["useRef", "React", "DOM", "forwardRef"],
    followUp: ["What's the difference between `RefObject` and `MutableRefObject`?", "How do you type `forwardRef`?"],
    related: ["TS035", "TS036"],
  },

  {
    id: "TS038",
    file: "typescript",
    tier: "midground",
    topic: "React + TypeScript",
    question: "How do you write a generic React component in TypeScript?",
    answer: "Generic React components accept a type parameter, allowing them to work with different data types while preserving type safety. The syntax has one gotcha in `.tsx` files: `<T>` alone is ambiguous with JSX. Fix: `<T,>` (trailing comma) or `<T extends unknown>` or `<T extends object>`.",
    quickAnswer: "Use `<T,>` or `<T extends unknown>` syntax in `.tsx` to avoid JSX ambiguity.",
    example: `// Generic list component
interface ListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  keyExtractor: (item: T) => string;
}

function List<T>({ items, renderItem, keyExtractor }: ListProps<T>) {
  return (
    <ul>
      {items.map((item, i) => (
        <li key={keyExtractor(item)}>{renderItem(item, i)}</li>
      ))}
    </ul>
  );
}

// Usage — TypeScript infers T from items
<List
  items={[{ id: 1, name: 'Alice' }, { id: 2, name: 'Bob' }]}
  keyExtractor={u => String(u.id)}
  renderItem={u => <span>{u.name}</span>}
/>

// Dropdown component
function Select<T extends { label: string; value: string }>(
  props: { options: T[]; onChange: (val: T) => void }
) { ... }`,
    pitfall: "In `.tsx` files `<T>` is parsed as JSX. Must use `<T,>` trailing comma, `<T extends unknown>`, or configure `tsconfig` to use `tsx` mode. This is one of the most common TypeScript + JSX gotchas.",
    interviewerExpectation: {
      junior: "Know generic components exist. Know the TSX syntax gotcha.",
      mid: "Write a generic list/table component. Type the generic correctly with constraints.",
      senior: "Write complex generics with multiple type params, constrained generics for render props patterns, and generic hooks.",
    },
    realWorldUse: "List/Table/Select components that work with any data type. Generic form components. Headless UI components.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["generics", "React", "generic-components", "TSX"],
    followUp: ["Why is `<T,>` needed in TSX files?", "How do you pass a generic type explicitly to a React component?"],
    related: ["TS009", "TS035"],
  },

  {
    id: "TS039",
    file: "typescript",
    tier: "surface",
    topic: "React + TypeScript",
    question: "How do you type `children` props in React TypeScript?",
    answer: "`React.ReactNode` is the broadest type for children — covers JSX elements, strings, numbers, fragments, portals, booleans, null. Use it for `children` prop. `React.ReactElement` is more specific — only JSX elements (not strings/numbers). `React.PropsWithChildren<P>` is a utility that adds `children?: ReactNode` to your props type. In React 18+, `React.FC` no longer includes `children` automatically — you must add it explicitly.",
    quickAnswer: "Use `children?: React.ReactNode` in props type. `ReactNode` is broadest, `ReactElement` is JSX-only.",
    example: `// Explicit children prop
interface CardProps {
  title: string;
  children: React.ReactNode; // any renderable content
}

function Card({ title, children }: CardProps) {
  return <div><h2>{title}</h2>{children}</div>;
}

// Using PropsWithChildren
type BadgeProps = React.PropsWithChildren<{ color: string }>;
// Equivalent: { color: string; children?: ReactNode }

// Requiring exactly one element (render prop pattern)
interface SlotProps {
  children: React.ReactElement; // single JSX element only
}

// Multiple named slots
interface LayoutProps {
  header: React.ReactNode;
  sidebar: React.ReactNode;
  children: React.ReactNode;
}`,
    pitfall: "Don't use `React.FC` to get children implicitly — it was removed in React 18 types. Always declare `children` explicitly. `ReactElement` vs `ReactNode`: `ReactElement` doesn't include `null`, `string`, `number` — use `ReactNode` for `children` unless you specifically need a single element.",
    interviewerExpectation: {
      junior: "Add `children: React.ReactNode` to props type.",
      mid: "Distinguish `ReactNode` vs `ReactElement`, use `PropsWithChildren`.",
      senior: "Design compound components with typed slots, render props with ReactElement constraints.",
    },
    realWorldUse: "Layout components, compound components (Tabs + Tab), context providers.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["children", "ReactNode", "ReactElement", "PropsWithChildren", "React"],
    followUp: ["What is the difference between `ReactNode` and `ReactElement`?", "How did React 18 change the `children` prop in `React.FC`?"],
    related: ["TS035", "TS036"],
  },

  {
    id: "TS040",
    file: "typescript",
    tier: "midground",
    topic: "React + TypeScript",
    question: "How do you type React Context with TypeScript?",
    answer: "Create context with a typed initial value using `React.createContext<Type>(defaultValue)`. A common pattern for contexts that start undefined: use `createContext<Type | undefined>(undefined)` and a custom hook that throws if context is undefined (avoiding the need to null-check everywhere). The Provider's `value` prop is automatically typed to match the context type.",
    quickAnswer: "`createContext<Type>(default)`. For mandatory-context pattern: `createContext<Type | undefined>(undefined)` + hook that asserts non-null.",
    example: `interface ThemeContextType {
  theme: 'light' | 'dark';
  toggle: () => void;
}

// Pattern 1: with default (when a sensible default exists)
const ThemeContext = React.createContext<ThemeContextType>({
  theme: 'light',
  toggle: () => {},
});

// Pattern 2: undefined default + throwing hook (recommended for required contexts)
const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx; // narrowed to AuthContextType — no null checks needed
}

// Provider
function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}`,
    pitfall: "Avoid `as AuthContextType` to bypass the undefined check — it silently fails when the provider is missing. The throwing hook pattern is safer. Also: don't put everything in one context — split by domain to prevent unnecessary re-renders.",
    interviewerExpectation: {
      junior: "Type the context with `createContext<Type>`.",
      mid: "Implement the throwing hook pattern to avoid null checks everywhere.",
      senior: "Design context API for performance (splitting contexts), type-safe context selectors, and when to use Zustand/Jotai instead.",
    },
    realWorldUse: "Auth context, theme context, feature flags context, localization context.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["Context", "createContext", "useContext", "React"],
    followUp: ["Why is the throwing hook pattern preferred for required contexts?", "How do you type `useContext` without a default value?"],
    related: ["TS035", "TS039"],
  },

  {
    id: "TS041",
    file: "typescript",
    tier: "midground",
    topic: "Advanced Types",
    question: "What is declaration merging and module augmentation?",
    answer: "Declaration merging is when TypeScript merges multiple declarations of the same name into one. Interfaces, namespaces, and enums support merging — types and classes don't. Module augmentation is a practical use: adding to an existing module's types from another file, without modifying the original. Common for adding custom properties to third-party types (e.g., adding a custom field to `Request` in Express, or properties to `process.env`).",
    quickAnswer: "Declaration merging = multiple interface/namespace declarations combined. Module augmentation = adding to existing module types from outside.",
    example: `// Interface merging — same name, different files
interface User { id: number; }
interface User { name: string; }
// Merged: { id: number; name: string; }

// Module augmentation — extend Express Request
import 'express';
declare module 'express' {
  interface Request {
    user?: { id: number; role: string };
  }
}
// Now req.user is typed across your app

// Global augmentation — add to Window
declare global {
  interface Window {
    __APP_CONFIG__: { apiUrl: string };
  }
}

// Extending process.env
declare namespace NodeJS {
  interface ProcessEnv {
    DATABASE_URL: string;
    JWT_SECRET: string;
  }
}`,
    pitfall: "Module augmentation requires the augmenting file to be a *module* (must have at least one import/export). If the file has no imports/exports it's treated as a script and `declare module` means something different. Also: augmentations are global — they affect all files that import the module.",
    interviewerExpectation: {
      junior: "Know interfaces can merge declarations.",
      mid: "Write module augmentation for Express Request or process.env.",
      senior: "Design library types that are intentionally augmentable (pattern used by react-query, styled-components, etc).",
    },
    realWorldUse: "Express middleware adding typed request properties. Typed environment variables. Extending third-party type definitions.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["declaration-merging", "module-augmentation", "ambient", "interface"],
    followUp: ["Can you merge a `type` alias?", "What must be true for a file to use `declare module` for augmentation?"],
    related: ["TS001", "TS032"],
  },

  {
    id: "TS042",
    file: "typescript",
    tier: "bedrock",
    topic: "Advanced Types",
    question: "What are variance, covariance, and contravariance in TypeScript?",
    answer: "Variance describes how subtyping of complex types relates to subtyping of their components. Covariance: if `Cat extends Animal`, then `Producer<Cat>` is assignable to `Producer<Animal>` — same direction. Contravariance: `Consumer<Animal>` is assignable to `Consumer<Cat>` — opposite direction. Function return types are covariant (more specific is OK). Function parameter types are contravariant (more general is OK). TypeScript enforces this with `strictFunctionTypes`.",
    quickAnswer: "Covariant = same direction (return types). Contravariant = opposite direction (parameter types). Functions parameters are contravariant.",
    example: `class Animal { breathe() {} }
class Cat extends Animal { meow() {} }

// Covariant: return types — Cat is more specific than Animal
type GetAnimal = () => Animal;
type GetCat = () => Cat;
const getAnimal: GetAnimal = (() => new Cat()); // OK — Cat is Animal

// Contravariant: parameter types — opposite direction
type FeedAnimal = (a: Animal) => void;
type FeedCat = (c: Cat) => void;
const feedAnimal: FeedAnimal = (a) => {};
const feedCat: FeedCat = feedAnimal; // OK — feedAnimal handles any animal (including cats)
// feedAnimal: FeedCat = ((_: Cat) => {}); // Error — feedCat can't handle all animals

// TypeScript enforces with strictFunctionTypes
// Method shorthand (bivariant — a known unsafety in TS):
interface Unsafe { handle(x: Cat): void; }
// Function property (contravariant — safe):
interface Safe { handle: (x: Cat) => void; }`,
    pitfall: "TypeScript uses bivariance for method shorthand (both `covariant` and `contravariant`) for historical reasons with arrays. Using function property syntax (`fn: (x: T) => void`) enables stricter contravariant checking. This is a real source of unsound typing in TypeScript.",
    interviewerExpectation: {
      junior: "Not expected to know this at all.",
      mid: "Vague understanding that parameter and return types have different rules.",
      senior: "Explain covariance/contravariance correctly, know bivariant method shorthand, and discuss how it relates to Liskov Substitution Principle.",
    },
    realWorldUse: "Understanding why certain function type assignability errors occur. Designing generic APIs correctly. Understanding why `Array<Cat>` isn't safely assignable to `Array<Animal>` for mutation.",
    estimatedTime: "4–5 min",
    interviewFrequency: "Low",
    tags: ["variance", "covariance", "contravariance", "advanced", "type-safety"],
    followUp: ["Why is `Array<Cat>` not assignable to `Array<Animal>` for mutation?", "What is the Liskov Substitution Principle?"],
    related: ["TS009", "TS024"],
  },

  {
    id: "TS043",
    file: "typescript",
    tier: "midground",
    topic: "Advanced Types",
    question: "What is structural typing and how does TypeScript use it?",
    answer: "TypeScript uses structural typing (also called duck typing): compatibility is based on the *shape* of a type, not its name or declaration origin. If type A has all the required properties of type B, then A is assignable to B — regardless of whether A explicitly says `implements B`. This differs from nominal typing (Java, C#) where types must explicitly declare their relationship.",
    quickAnswer: "TypeScript checks *shape* (property names + types), not type names. If the shape fits, it's compatible.",
    example: `interface Point2D { x: number; y: number; }

// This class never says 'implements Point2D'
class Coordinate {
  x: number;
  y: number;
  constructor(x: number, y: number) { this.x = x; this.y = y; }
}

function printPoint(p: Point2D) {
  console.log(p.x, p.y);
}

// Works — Coordinate has the same shape as Point2D
printPoint(new Coordinate(1, 2)); // OK
printPoint({ x: 3, y: 4 }); // OK — plain object works too

// Extra properties are OK (structural compatibility is subset)
const p3d = { x: 1, y: 2, z: 3 };
printPoint(p3d); // OK — has x and y (z is ignored)

// But direct object literal is excess property checked:
printPoint({ x: 1, y: 2, z: 3 }); // Error — excess property check`,
    pitfall: "Excess property checking only applies to *direct object literals* — not to variables or function call results. This inconsistency trips people up. Structural typing also means TypeScript `private` fields don't create nominal uniqueness — two classes with the same shape (even with `private`) may be structurally compatible.",
    interviewerExpectation: {
      junior: "Know TypeScript checks shape, not name.",
      mid: "Explain excess property checking and why it only applies to object literals.",
      senior: "Discuss structural vs nominal typing tradeoffs, how to simulate nominal typing with branded types, and implications for `private` fields.",
    },
    realWorldUse: "Every TypeScript program. Understanding why interfaces don't need to be explicitly implemented. Building flexible APIs that accept 'anything with the right shape'.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["structural-typing", "duck-typing", "compatibility", "excess-property-check"],
    followUp: ["What is excess property checking and when does it apply?", "How would you simulate nominal typing in TypeScript?"],
    related: ["TS001", "TS029"],
  },

  {
    id: "TS044",
    file: "typescript",
    tier: "bedrock",
    topic: "Advanced Types",
    question: "What are branded types (nominal typing simulation) in TypeScript?",
    answer: "Branded types simulate nominal typing in TypeScript's structural system by adding a unique 'brand' property that distinguishes otherwise identical types. Since TypeScript is structural, `type UserId = string` and `type PostId = string` are interchangeable — both are just `string`. A brand makes them incompatible: `type UserId = string & { readonly __brand: 'UserId' }`. You can't accidentally pass a `PostId` where a `UserId` is expected.",
    quickAnswer: "Branded type = intersect a primitive with a phantom brand property to make structurally identical types incompatible.",
    example: `// Without branding — UserId and PostId are identical
type UserId = string;
type PostId = string;
function getPost(id: PostId) {}
const userId: UserId = 'abc';
getPost(userId); // No error — but semantically wrong!

// With branding
type UserId = string & { readonly __brand: 'UserId' };
type PostId = string & { readonly __brand: 'PostId' };

// Constructor function (the brand is never actually set at runtime)
function asUserId(id: string): UserId { return id as UserId; }
function asPostId(id: string): PostId { return id as PostId; }

const uid = asUserId('user-123');
const pid = asPostId('post-456');

function getPost(id: PostId) {}
getPost(uid); // Error! UserId is not assignable to PostId
getPost(pid); // OK`,
    pitfall: "The brand property (`__brand`) never actually exists at runtime — it's purely a type-level fiction. The `as UserId` assertion is required to construct the branded value. This is a legitimate use of type assertion.",
    interviewerExpectation: {
      junior: "Not expected.",
      mid: "Know the pattern exists and why it's needed.",
      senior: "Implement branded types, use them for validated inputs (email, URL, UUID), discuss tradeoffs (more assertions required, more type safety).",
    },
    realWorldUse: "ID types (UserId vs PostId). Validated strings (Email, URL, ISODate). Currency types (USD vs EUR). Preventing unit confusion (Meters vs Feet).",
    estimatedTime: "3–4 min",
    interviewFrequency: "Low",
    tags: ["branded-types", "nominal-typing", "advanced", "type-safety"],
    followUp: ["Why does TypeScript's structural typing make branded types necessary?", "How do you create a branded type at runtime without performance overhead?"],
    related: ["TS043", "TS007"],
  },

  {
    id: "TS045",
    file: "typescript",
    tier: "midground",
    topic: "Advanced Types",
    question: "How do you handle `unknown` from try/catch and API responses?",
    answer: "In TypeScript with `useUnknownInCatchVariables: true` (enabled by `strict`), caught errors are typed `unknown` instead of `any`. You must narrow before accessing properties. For API responses, the return from `fetch().json()` is `any` — use type predicates or validation libraries (zod, io-ts) to parse and narrow. This is where the `unknown` type shines in real-world code.",
    quickAnswer: "Catch errors are `unknown` in strict mode — check with `instanceof Error`. API JSON is `any` — validate with zod or a type predicate.",
    example: `// Try/catch with unknown error
try {
  await riskyOperation();
} catch (error) {
  // error: unknown (with useUnknownInCatchVariables)
  if (error instanceof Error) {
    console.error(error.message); // safe
  } else if (typeof error === 'string') {
    console.error(error);
  } else {
    console.error('Unknown error:', error);
  }
}

// API response — fetch returns Promise<any>
async function fetchUser(id: number): Promise<User> {
  const res = await fetch(\`/api/users/\${id}\`);
  const data: unknown = await res.json();
  // Option 1: Type predicate
  if (!isUser(data)) throw new Error('Invalid user response');
  return data;
  // Option 2: Zod
  return UserSchema.parse(data); // throws if invalid
}`,
    pitfall: "Don't just cast `(error as Error).message` — if the thrown value isn't an `Error` instance, this crashes. Always use `instanceof Error` check. Similarly, don't cast API responses — validate them.",
    interviewerExpectation: {
      junior: "Know errors can be `unknown` in strict mode.",
      mid: "Write proper error narrowing with `instanceof Error`. Know API responses need validation.",
      senior: "Design type-safe API clients with runtime validation (zod), error handling utilities, and discuss why `any` from `response.json()` is dangerous.",
    },
    realWorldUse: "Every try/catch block. API clients. Form submission handlers. Server action error handling in Next.js.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["unknown", "error-handling", "try-catch", "API", "validation"],
    followUp: ["What is `useUnknownInCatchVariables`?", "How does a validation library like zod help with TypeScript?"],
    related: ["TS003", "TS015"],
  },
];
