import type { Question } from "./types";

export const jsQuestions: Question[] = [
  // ─── Closures & Scope ────────────────────────────────────────────────────
  {
    id: "JS001",
    file: "js",
    tier: "surface",
    topic: "Closures & Scope",
    question: "What is a closure?",
    quickAnswer:
      "A closure is a function that retains access to variables from its outer scope even after that outer function has finished executing.",
    answer:
      'A closure is a function that retains access to variables from its enclosing lexical scope even after that outer function has returned. When you define a function inside another function, the inner function "closes over" the outer scope — the variables aren\'t garbage-collected because the inner function holds a live reference to them. Every function in JavaScript is a closure over the scope it was defined in.',
    example: `function makeCounter() {
  let count = 0;
  return function increment() {
    count++;
    return count;
  };
}

const counter = makeCounter();
console.log(counter()); // 1
console.log(counter()); // 2
console.log(counter()); // 3`,
    output: "1\n2\n3",
    explanation:
      "`makeCounter` runs, creates `count = 0`, and returns `increment`. The stack frame for `makeCounter` is gone, but `increment` still holds a reference to the lexical environment that contained `count`. Each call to `counter()` finds the same `count` variable, mutates it, and returns the new value.",
    pitfall:
      "Candidates assume closures copy the variable's value at creation time. They capture the live binding — if the outer variable changes later, the closure sees the updated value. This is exactly what causes the classic `var` loop bug.",
    interviewerExpectation: {
      junior:
        "Can define a closure and write a simple counter example. Knows the term 'lexical scope'.",
      mid: "Explains why closures don't copy values, identifies practical uses (module pattern, memoization, event factories), and recognizes the `var` loop pitfall.",
      senior:
        "Covers the full picture: lexical environment chain, GC implications (large scopes kept alive by long-lived closures), when to break closures deliberately with IIFE or `let`, and React Hooks as closures in production.",
    },
    realWorldUse:
      "React `useState` and `useEffect` are closures over render-scope values. Debounce/throttle wrap a function in a closure over the timer ID. The module pattern uses closures to create private state.",
    estimatedTime: "1 min",
    interviewFrequency: "Very High",
    tags: ["closures", "scope"],
    followUp: ["JS002", "JS003"],
    related: ["JS002", "JS003", "JS004", "JS005", "JS006", "JS032"],
  },
  {
    id: "JS002",
    file: "js",
    tier: "surface",
    topic: "Closures & Scope",
    question:
      "What exactly does a closure capture — the variable, or its value?",
    quickAnswer:
      "The variable binding itself, by reference — not a snapshot of its value. If the variable changes after the closure is created, the closure sees the new value.",
    answer:
      "The variable itself, by reference — not a snapshot of its value at the time the closure was created. The closure keeps the surrounding scope alive, so if the variable changes later, the function sees the updated value. This is exactly why loop variables declared with `var` famously break: every callback closes over the same single binding, not a per-iteration copy.",
    example: `function makeAdder(x) {
  return function(y) { return x + y; };
}
const add5 = makeAdder(5);
console.log(add5(3));  // 8

// Reference capture — not value copy
function demo() {
  let val = 1;
  const read = () => val;
  val = 99;
  return read;
}
console.log(demo()());  // 99, not 1`,
    output: "8\n99",
    explanation:
      "In `makeAdder`, `x` is captured by reference — but since `x` is a parameter and never reassigned, it always reads `5`. In `demo`, `read` is created when `val` is 1, but the closure holds a reference to the binding, not the value 1. By the time `read` is returned and called, `val` has been reassigned to 99, so that's what the closure reads.",
    pitfall:
      "Thinking closures snapshot the value at the moment of creation. They don't. A classic bug: `setTimeout(() => console.log(i), 100)` inside a `var` loop logs the final value of `i` for every callback because all callbacks close over the same variable.",
    interviewerExpectation: {
      junior:
        "Knows closures capture variables by reference, not value. Can explain the `var` loop bug.",
      mid: "Can trace through a mutation scenario and predict the output. Explains the fix using `let` or IIFE.",
      senior:
        "Explains why this behavior exists (lexical environment, reference semantics), when it causes real bugs in production (async callbacks, event listeners), and patterns to work around it.",
    },
    realWorldUse:
      "React stale closure bug: `useEffect` closing over an old state value because the dependency array is missing. Fix is adding the value to deps or using the updater form `setState(prev => ...)`.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["closures", "scope"],
    followUp: ["JS003"],
    related: ["JS001", "JS003", "JS005", "JS011"],
  },
  {
    id: "JS003",
    file: "js",
    tier: "midground",
    topic: "Closures & Scope",
    question:
      "Why does using `let` instead of `var` in a for-loop fix the classic closure bug?",
    quickAnswer:
      "`let` creates a fresh binding per iteration; all closures created in that iteration share the same fresh copy. `var` creates one binding for the entire function, so all closures share the final value.",
    answer:
      "`let` has block scope, and the JavaScript engine creates a fresh binding for the loop variable on every iteration. So each closure captures its own independent copy. `var` has function scope — all iterations share one binding — so by the time the callbacks fire, every closure reads the same final value.",
    example: `// Bug — var: one binding, all callbacks log 3
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log('var:', i), 0);
}

// Fix — let: fresh binding per iteration
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log('let:', j), 0);
}`,
    output: "var: 3\nvar: 3\nvar: 3\nlet: 0\nlet: 1\nlet: 2",
    explanation:
      "The three `var` callbacks all close over the same `i` variable. By the time the `setTimeout` fires (after the synchronous loop completes), `i` is `3`. With `let`, the engine behaves as if it copies `j` into a new block-scoped variable on each iteration — each callback closes over its own `j` with the value it had when the iteration ran.",
    pitfall:
      "Candidates say '`let` is block-scoped' without explaining the per-iteration binding mechanism. That mechanism is non-obvious: the spec says the binding is re-created fresh each iteration, not just that it's block-scoped.",
    interviewerExpectation: {
      junior:
        "Knows `let` fixes the bug. Can describe what the output difference is.",
      mid: "Explains the per-iteration binding behavior and why `var` doesn't have it. Can also propose the IIFE workaround.",
      senior:
        "Explains the spec-level mechanism, connects it to temporal dead zone, and knows the IIFE workaround: `(function(i){ setTimeout(()=>console.log(i),0) })(i)` pre-ES6.",
    },
    realWorldUse:
      "Any async callback created inside a loop: adding click listeners to a list of elements, batching API calls per item, animation frame loops.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["closures", "let-vs-var"],
    followUp: ["JS002"],
    related: ["JS001", "JS002", "JS004", "JS006", "JS049"],
  },
  {
    id: "JS004",
    file: "js",
    tier: "midground",
    topic: "Closures & Scope",
    question:
      "How does an IIFE create a new scope, and why was that pattern common before `let`/`const`?",
    quickAnswer:
      "An IIFE creates a function scope immediately. Pre-ES6, that was the only way to introduce a local variable boundary, since `var` leaks out of blocks but not functions.",
    answer:
      "An IIFE — an immediately-invoked function expression — creates a new function scope on the spot, which was the only portable way to introduce a fresh variable boundary before ES6. Since `var` leaks out of blocks but not out of functions, wrapping code in `(function(){ ... })()` gave you local variables that wouldn't pollute the outer scope or the global object. `let` and `const` made IIFEs largely unnecessary for this purpose.",
    example: `// Pre-ES6: IIFE to create a private scope
var result = (function() {
  var privateVar = 42;
  return privateVar * 2;
})();
console.log(result);      // 84
console.log(typeof privateVar); // undefined — not leaked

// IIFE to fix loop closure (pre-let)
for (var i = 0; i < 3; i++) {
  (function(captured) {
    setTimeout(() => console.log(captured), 0);
  })(i);
}`,
    output: "84\nundefined\n0\n1\n2",
    explanation:
      "The IIFE runs immediately and returns `84`. `privateVar` never exists in the outer scope — it only lives inside the function. In the loop, each IIFE call receives the current `i` as `captured` and closes over that local copy, not the shared `var i`.",
    pitfall:
      "Thinking IIFEs are just 'old syntax' with no relevance today. They're still used in module bundlers, polyfills, and any code that must run in non-ES6 environments. Also: an IIFE is a function expression — it cannot be a declaration (`function foo(){}()` throws a SyntaxError).",
    interviewerExpectation: {
      junior:
        "Knows what IIFE stands for and can write one. Knows it creates a scope.",
      mid: "Explains why IIFEs were necessary pre-ES6, can use them to capture loop variables, and understands the function-expression requirement.",
      senior:
        "Compares IIFE to module scope (ESM), explains bundle formats (UMD/CommonJS output uses IIFEs), and knows when modern code still benefits from IIFEs (e.g., top-level await shims, bundle wrappers).",
    },
    realWorldUse:
      "Webpack and Rollup wrap module output in IIFEs to avoid global scope pollution. jQuery and many legacy libraries use them. Still appears in polyfills distributed as standalone scripts.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["iife", "scope"],
    related: ["JS001", "JS003", "JS051"],
  },
  {
    id: "JS005",
    file: "js",
    tier: "bedrock",
    topic: "Closures & Scope",
    question:
      "Three `setTimeout` callbacks are created in a loop using `var`. What do they log, and why? How does the fix with `let` change the underlying mechanism?",
    quickAnswer:
      "With `var` all three log `3` — they share one binding. With `let` they log `0`, `1`, `2` — each iteration creates a fresh binding the closure captures independently.",
    answer:
      "With `var`, all three callbacks share the same `i` binding. By the time any of them fires (the loop has already finished), `i` is `3`, so they all log `3`. With `let`, the engine creates a new binding for `i` on each iteration — it's as if the runtime copies the current value into a fresh variable that only that iteration's closure can see. The fix isn't just \"let is better\"; it's that `let` triggers per-iteration scope materialization, which `var` never does.",
    example: `// var — one binding
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log('var i =', i), 0);
}
// let — per-iteration binding
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log('let j =', j), 0);
}
// IIFE workaround (pre-ES6 equivalent)
for (var k = 0; k < 3; k++) {
  (function(k) {
    setTimeout(() => console.log('iife k =', k), 0);
  })(k);
}`,
    output:
      "var i = 3\nvar i = 3\nvar i = 3\nlet j = 0\nlet j = 1\nlet j = 2\niife k = 0\niife k = 1\niife k = 2",
    explanation:
      "The `var` loop runs synchronously: i goes 0→1→2→3 (exit condition), then the event loop processes the three setTimeout callbacks — all of which read the same `i`, now `3`. The `let` loop creates a new block scope each iteration; each callback's lexical environment contains its own `j`. The IIFE captures `k` by value into a function parameter — function parameters are local bindings, so each invocation gets its own.",
    pitfall:
      "Expecting the `var` loop to log `0 1 2` because the callbacks were 'registered when i was 0, 1, 2'. Registration time has nothing to do with the value at execution time — only the binding matters.",
    interviewerExpectation: {
      junior: "Predicts `3 3 3` for `var`. May not fully explain why.",
      mid: "Correctly predicts both outputs and explains the binding mechanism. Proposes `let` or IIFE as fixes.",
      senior:
        "Traces the event loop: synchronous loop → callbacks queued → stack empty → callbacks run → read the (now final) binding. Discusses the spec's IterationEnvironment for `let`. Notes that this also affects `const` (which can't be used in a numeric for-loop since it's reassigned each iteration).",
    },
    realWorldUse:
      "Attaching click handlers to dynamically generated list items. A very common React anti-pattern: registering event listeners in a loop with `var` inside `useEffect`.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["closures", "event-loop", "let-vs-var"],
    related: ["JS001", "JS002", "JS003", "JS013"],
  },
  {
    id: "JS006",
    file: "js",
    tier: "midground",
    topic: "Closures & Scope",
    question: "What is the temporal dead zone?",
    quickAnswer:
      "The TDZ is the window between entering a block and reaching a `let`/`const` declaration. Accessing the variable in that window throws a `ReferenceError`, even though the declaration is hoisted.",
    answer:
      "Variables declared with `let` and `const` exist in the temporal dead zone from the start of their enclosing block until the declaration is evaluated. Accessing them in that window throws a `ReferenceError`. The variable is technically hoisted (the engine knows it exists), but it's not initialized yet — unlike `var`, which is hoisted and initialized to `undefined`. The TDZ is why you can't use a `let` variable before its declaration even if it's in the same block.",
    example: `// var — hoisted and initialized to undefined
console.log(a); // undefined (no error)
var a = 5;

// let — hoisted but NOT initialized (TDZ)
try {
  console.log(b); // ReferenceError
} catch(e) {
  console.log(e.message);
}
let b = 10;

// TDZ in a block
{
  // TDZ starts here for c
  try { console.log(c); } catch(e) { console.log('TDZ:', e.message); }
  let c = 20; // TDZ ends here
  console.log(c); // 20
}`,
    output:
      "undefined\nCannot access 'b' before initialization\nTDZ: Cannot access 'c' before initialization\n20",
    explanation:
      "When the JS engine enters a block, it registers all `let`/`const` bindings but leaves them uninitialized — that's the TDZ. `var` by contrast is both hoisted and initialized to `undefined`. Reading `b` before its declaration reaches the runtime evaluator throws because the binding exists but has no value assigned yet.",
    pitfall:
      "Thinking TDZ means `let`/`const` are not hoisted. They are hoisted — but hoisted without initialization, which is meaningfully different. Another pitfall: TDZ applies to function parameters with default values that reference earlier params.",
    interviewerExpectation: {
      junior:
        "Knows `let`/`const` throw if accessed before declaration. May not know the term TDZ.",
      mid: "Explains TDZ correctly, distinguishes from `var` hoisting, knows the exact error message.",
      senior:
        "Explains the spec-level distinction: binding is created at environment record instantiation time but not initialized until the declaration executes. Discusses typeof guard: `typeof undeclaredVar` returns 'undefined' but `typeof tdz_var` in TDZ throws.",
    },
    realWorldUse:
      "Any linting rule around `no-use-before-define`. TypeScript uses TDZ analysis to prevent class instances from referencing their own methods during construction in some patterns.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["let-vs-var", "hoisting"],
    related: ["JS003", "JS049", "JS051"],
  },

  // ─── Prototypes & this ───────────────────────────────────────────────────
  {
    id: "JS007",
    file: "js",
    tier: "surface",
    topic: "Prototypes & this",
    question: "What is the prototype chain?",
    quickAnswer:
      "Every object has an internal `[[Prototype]]` link. Property lookups walk this chain until the property is found or `null` is reached. That's how objects inherit methods without copying them.",
    answer:
      "Every JavaScript object has an internal `[[Prototype]]` link that points to another object (or `null`). When you access a property, the engine looks for it on the object first; if not found, it walks up the chain to the prototype, then that prototype's prototype, and so on until it finds the property or reaches `null`. This chain is how objects inherit methods — `Array.prototype`, `Object.prototype` — without copying them to every instance.",
    example: `const animal = { breathes: true };
const dog = Object.create(animal);
dog.barks = true;

console.log(dog.barks);    // true  — own property
console.log(dog.breathes); // true  — inherited from animal
console.log(dog.hasOwnProperty('breathes')); // false

// Chain: dog → animal → Object.prototype → null
console.log(Object.getPrototypeOf(dog) === animal); // true`,
    output: "true\ntrue\nfalse\ntrue",
    explanation:
      "`dog.barks` is found on `dog` itself — own property lookup succeeds immediately. `dog.breathes` is not on `dog`, so the engine checks `dog`'s `[[Prototype]]` which is `animal`, and finds it there. `hasOwnProperty` only checks own properties, confirming `breathes` is inherited. `Object.getPrototypeOf` surfaces the internal link.",
    pitfall:
      "Mutating a shared prototype method after instances are created affects all existing instances — they all share the same prototype object. Also: `for...in` iterates inherited properties; use `hasOwnProperty` guard or `Object.keys` to avoid it.",
    interviewerExpectation: {
      junior:
        "Can describe the chain and why `dog.breathes` works. Knows `Object.prototype` is at the top.",
      mid: "Explains the lookup algorithm, `hasOwnProperty`, and the difference between `for...in` and `Object.keys`. Draws the chain correctly.",
      senior:
        "Discusses property shadowing (an own property with the same name as a prototype property), setter inheritance surprises, performance implications of deep chains, and prototype pollution attacks.",
    },
    realWorldUse:
      "Class syntax (`class Dog extends Animal`) compiles to prototype chain setup. All built-in methods (`Array.prototype.map`, `String.prototype.trim`) are accessed via the chain.",
    estimatedTime: "1 min",
    interviewFrequency: "Very High",
    tags: ["prototypes", "inheritance"],
    followUp: ["JS008", "JS009"],
    related: ["JS008", "JS009", "JS010", "JS011", "JS012"],
  },
  {
    id: "JS008",
    file: "js",
    tier: "surface",
    topic: "Prototypes & this",
    question:
      "What does `this` refer to inside a regular function vs an arrow function?",
    quickAnswer:
      "Regular function: `this` is determined at call time by how the function is invoked. Arrow function: `this` is inherited from the surrounding lexical scope at definition time and can never be changed.",
    answer:
      "A regular function's `this` is determined at call time by how the function is invoked — as an object method, a plain call, or via `call`/`apply`/`bind`. An arrow function has no `this` of its own; it captures `this` lexically from the enclosing scope at definition time, exactly like any other closed-over variable. You can't rebind an arrow function's `this` with `bind`, `call`, or `apply`.",
    example: `const obj = {
  name: 'Alice',
  regular: function() { return this.name; },
  arrow: () => this?.name,  // 'this' is outer scope (undefined in module)
  nested() {
    const inner = () => this.name; // 'this' lexically from nested()
    return inner();
  }
};

console.log(obj.regular()); // 'Alice'  — call-site is obj
console.log(obj.arrow());   // undefined — lexical 'this', not obj
console.log(obj.nested());  // 'Alice'  — inner arrow inherits obj.nested's 'this'

const detached = obj.regular;
console.log(detached());    // undefined (strict) or global.name`,
    output: "Alice\nundefined\nAlice\nundefined",
    explanation:
      "`regular` is called as `obj.regular()` — the object to the left of the dot is `obj`, so `this = obj`. `arrow` has no own `this`; it captured the outer `this` at definition time (module-level, which is `undefined` in strict mode). `nested` is also called with `obj` as the receiver, and `inner` arrow inherits that same `this`. `detached` is called without a receiver — plain call, `this` is `undefined` in strict mode.",
    pitfall:
      "Using an arrow function as an object method and expecting `this` to be the object. Arrow functions capture `this` from where they were defined, not where they are called. The opposite mistake: using `function` inside a callback where you need `this` from the outer context — use an arrow instead.",
    interviewerExpectation: {
      junior:
        "Knows `this` differs between arrow and regular functions. Can describe the basic rule.",
      mid: "Explains call-site binding for regular functions, lexical binding for arrows. Identifies `bind`/`call`/`apply` as rebinding tools (ineffective on arrows).",
      senior:
        "Covers all four binding rules in order (new, explicit, implicit, default), explains arrow functions as lexical `this` closures, and identifies class field arrow methods as a common pattern to avoid method unbinding.",
    },
    realWorldUse:
      "React class components: binding `this.handleClick` in constructor or using class field arrows. `setTimeout(this.method.bind(this), 1000)`. Event listener callbacks.",
    estimatedTime: "1 min",
    interviewFrequency: "Very High",
    tags: ["this", "arrow-functions"],
    followUp: ["JS010"],
    related: ["JS007", "JS009", "JS010", "JS050", "JS058"],
  },
  {
    id: "JS009",
    file: "js",
    tier: "midground",
    topic: "Prototypes & this",
    question:
      "What does `Object.create(proto)` do, and how does it differ from using `new`?",
    quickAnswer:
      "`Object.create(proto)` creates an empty object with `proto` as its prototype — no constructor runs. `new Foo()` also sets the prototype but additionally calls `Foo` as a constructor.",
    answer:
      "`Object.create(proto)` returns a new empty object whose `[[Prototype]]` is set to `proto`. It doesn't call any constructor function — you get a clean instance with the prototype wired up and nothing else. `new Foo()` also sets the prototype (to `Foo.prototype`), but it additionally calls `Foo` as a constructor with `this` bound to the new object, so any initialization logic in the constructor runs. `Object.create` is the lower-level primitive; `new` is built on top of it.",
    example: `function Animal(name) {
  this.name = name;
}
Animal.prototype.speak = function() {
  return this.name + ' speaks';
};

// new — runs constructor
const a = new Animal('Cat');
console.log(a.name);    // 'Cat'
console.log(a.speak()); // 'Cat speaks'

// Object.create — no constructor
const b = Object.create(Animal.prototype);
console.log(b.name);    // undefined — constructor never ran
console.log(b.speak()); // 'undefined speaks' — prototype accessible`,
    output: "Cat\nCat speaks\nundefined\nundefined speaks",
    explanation:
      "`new Animal('Cat')` creates an object, sets its `[[Prototype]]` to `Animal.prototype`, calls `Animal` with `this` bound to the new object (setting `this.name`), and returns the object. `Object.create(Animal.prototype)` skips the constructor entirely — the object's prototype chain is set up identically, but no initialization runs. `b.speak()` works because `speak` is on `Animal.prototype`.",
    pitfall:
      "Thinking `Object.create(null)` creates a normal object. It creates a completely prototype-free object — no `toString`, no `hasOwnProperty`. This is intentional for safe hash-map objects but breaks code that assumes every object inherits from `Object.prototype`.",
    interviewerExpectation: {
      junior:
        "Knows both create objects with prototype linkage. Can explain `new` calls the constructor.",
      mid: "Can implement `new` manually using `Object.create` and explain every step. Knows `Object.create(null)` for dictionary objects.",
      senior:
        "Discusses parasitic combination inheritance, `class extends` under the hood, and when to prefer composition (`Object.create`) over inheritance (`new`).",
    },
    realWorldUse:
      "ES6 `class` syntax desugars to prototype assignment. `Object.create(null)` is used in performance-critical dictionary objects (no prototype chain to walk).",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["prototypes", "object-create"],
    related: ["JS007", "JS008", "JS010", "JS011"],
  },
  {
    id: "JS010",
    file: "js",
    tier: "midground",
    topic: "Prototypes & this",
    question: "Walk through what `new` actually does step by step.",
    quickAnswer:
      "`new Foo()` creates an empty object, sets its prototype to `Foo.prototype`, calls `Foo` with `this` bound to that object, then returns it (unless `Foo` explicitly returns a different object).",
    answer:
      "Four steps happen: first, a new empty object is created. Second, its `[[Prototype]]` is linked to the constructor function's `.prototype` property. Third, the constructor is called with `this` bound to that new object — any properties the constructor assigns land on the new instance. Fourth, if the constructor returns an object explicitly, that object is used as the result; otherwise the newly created object is returned. That last rule is the subtle one — a constructor that accidentally returns an object will silently discard the new instance.",
    example: `// Manual implementation of 'new'
function myNew(Constructor, ...args) {
  const obj = Object.create(Constructor.prototype);
  const result = Constructor.apply(obj, args);
  return result instanceof Object ? result : obj;
}

function Person(name) {
  this.name = name;
}
Person.prototype.greet = function() { return 'Hi, ' + this.name; };

const p = myNew(Person, 'Alice');
console.log(p.name);    // 'Alice'
console.log(p.greet()); // 'Hi, Alice'
console.log(p instanceof Person); // true`,
    output: "Alice\nHi, Alice\ntrue",
    explanation:
      "`myNew` mirrors what the `new` keyword does: create an object linked to `Constructor.prototype`, call the constructor with that object as `this`, and return the result (defaulting to the object if the constructor didn't return an object). `instanceof Person` returns `true` because `p`'s `[[Prototype]]` is `Person.prototype`.",
    pitfall:
      "The return-value override rule: `function Foo(){ return { surprise: true }; }` — `new Foo()` returns `{ surprise: true }`, not the new instance. Returning a primitive (number, string) doesn't override — the new instance is still returned in that case.",
    interviewerExpectation: {
      junior:
        "Knows `new` creates an object and calls the constructor. Can name the four steps.",
      mid: "Can implement `myNew` correctly. Explains the return-value override rule.",
      senior:
        "Discusses `new.target` (a meta-property that tells you whether a function was called with `new`), `Reflect.construct`, and cases where `new` behavior matters for polyfilling ES6 classes.",
    },
    realWorldUse:
      "Every `class` instantiation uses `new` under the hood. Understanding this is required for writing polyfills, debugging inheritance hierarchies, and understanding `instanceof`.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["new", "prototypes", "this"],
    related: ["JS007", "JS008", "JS009", "JS011", "JS058"],
  },
  {
    id: "JS011",
    file: "js",
    tier: "bedrock",
    topic: "Prototypes & this",
    question:
      "What is the difference between `__proto__` and `prototype`, and why does confusing them cause bugs?",
    quickAnswer:
      "`prototype` is a property on functions — it becomes the `[[Prototype]]` of instances. `__proto__` is the actual prototype link on every object instance. Different things on different kinds of objects.",
    answer:
      "`prototype` is a property on constructor functions — it's the object that will be set as `[[Prototype]]` on instances created by `new`. `__proto__` is the actual internal prototype link on every object instance, exposing its `[[Prototype]]` as an accessor. Confusing them causes bugs like mutating `Foo.prototype` after instances exist (which affects all existing instances since they share the same reference), or reading `instance.__proto__` expecting the constructor's properties instead of the prototype object. The spec-correct way to access the prototype chain is `Object.getPrototypeOf(instance)`.",
    example: `function Dog(name) { this.name = name; }
Dog.prototype.bark = function() { return 'Woof'; };

const rex = new Dog('Rex');

console.log(typeof Dog.prototype);             // 'object'
console.log(Object.getPrototypeOf(rex) === Dog.prototype); // true
console.log(rex.__proto__ === Dog.prototype);  // true (same thing)

// Mutating prototype affects all instances
Dog.prototype.bark = function() { return 'Yap'; };
console.log(rex.bark()); // 'Yap' — rex shares the prototype

// Dog itself has a __proto__ too (Function.prototype)
console.log(Object.getPrototypeOf(Dog) === Function.prototype); // true`,
    output: "object\ntrue\ntrue\nYap\ntrue",
    explanation:
      "`Dog.prototype` is the object assigned as `[[Prototype]]` to every instance created with `new Dog()`. `rex.__proto__` (or `Object.getPrototypeOf(rex)`) is the same object — the instance's internal link. When we reassign `Dog.prototype.bark`, all instances see the new version because they all point at the same prototype object. `Dog` itself is a function object whose prototype is `Function.prototype`.",
    pitfall:
      "Setting `Foo.prototype = newObj` after instances are created breaks `instanceof` for existing instances. Also: `__proto__` is non-standard (though widely supported) — prefer `Object.getPrototypeOf` in production code.",
    interviewerExpectation: {
      junior:
        "Confuses the two. With prompting can identify which belongs to functions vs instances.",
      mid: "Correctly distinguishes them, knows `Object.getPrototypeOf` is the spec-correct API, and understands the shared-reference implication.",
      senior:
        "Explains prototype pollution via `__proto__` assignment, why `Object.create(null)` objects are safe against it, and how libraries like lodash guard against it.",
    },
    realWorldUse:
      "Prototype pollution attacks (CVE-level security bugs): `obj['__proto__']['isAdmin'] = true` poisons `Object.prototype` for all objects in the process.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["prototypes", "proto"],
    related: ["JS007", "JS009", "JS010"],
  },
  {
    id: "JS012",
    file: "js",
    tier: "bedrock",
    topic: "Prototypes & this",
    question:
      "You call a method on an object that doesn't have it. The method references `this`. How does JavaScript resolve both the method lookup and the `this` binding?",
    quickAnswer:
      "The engine walks the prototype chain to find the method. Once found, it's called with `this` bound to the original receiver — the object the call was made on, not the prototype where the method lives.",
    answer:
      "The engine walks the prototype chain to find the method — say it lives on `Foo.prototype`. Once found, it's invoked with `this` set to the original object the call was made on, not to `Foo.prototype`. That's the \"implicit binding\" rule: the object to the left of the dot at call time becomes `this`. The method itself doesn't know it lives on the prototype — it just receives the instance as `this` and operates on that.",
    example: `function Shape() {}
Shape.prototype.area = function() {
  return this.width * this.height;
};

const rect = { width: 5, height: 3 };
Object.setPrototypeOf(rect, Shape.prototype);

console.log(rect.area()); // 15

// 'this' is rect, even though 'area' lives on Shape.prototype
Shape.prototype.whoAmI = function() {
  return 'I am ' + JSON.stringify(this);
};
console.log(rect.whoAmI()); // 'I am {"width":5,"height":3}'`,
    output: `15\nI am {"width":5,"height":3}`,
    explanation:
      "`rect.area()` — the engine doesn't find `area` on `rect` itself, so it walks up to `Shape.prototype` and finds it there. But `this` in the call `rect.area()` is determined by the call site: the receiver is `rect` (left of the dot). So `this.width` and `this.height` read from `rect`, not from `Shape.prototype`. Same with `whoAmI` — `this` is still `rect`.",
    pitfall:
      "Thinking `this` inside a method refers to the object the method is defined on (the prototype). It refers to the object the method is called on. If you extract the method (`const fn = rect.area; fn()`) the binding is lost and `this` becomes `undefined` (strict) or `global`.",
    interviewerExpectation: {
      junior:
        "Knows property lookup walks the chain. May not articulate the `this` binding rule clearly.",
      mid: "Correctly states implicit binding rule: receiver is `this`. Can explain what breaks when a method is detached from its object.",
      senior:
        "Traces the full resolution: prototype chain walk + receiver-binding rule + what happens with `super` in ES6 classes (which is prototype-based, not `this`-based).",
    },
    realWorldUse:
      "Every class method call in JavaScript. React class component lifecycle methods (`this.setState`) rely on implicit binding. Detachment happens when passing `this.method` as a callback without `.bind`.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["prototypes", "this"],
    related: ["JS007", "JS008", "JS010", "JS050"],
  },

  // ─── Event Loop & Async ──────────────────────────────────────────────────
  {
    id: "JS013",
    file: "js",
    tier: "surface",
    topic: "Event Loop & Async",
    question: "How does the JavaScript event loop work?",
    quickAnswer:
      "The event loop watches the call stack and the task queue. When the stack is empty, it pulls the next task from the queue and runs it. Microtasks (Promises) are drained completely between each task.",
    answer:
      "JavaScript runs on a single thread. The event loop's job is to keep checking: if the call stack is empty, pull the next task from the task queue and push it onto the stack. Each task runs to completion before the next one starts — there's no preemption. Async operations (timers, I/O, network) are handed off to the browser or Node runtime, which queues a callback when the operation finishes. The event loop picks it up when the stack is clear.",
    example: `console.log('1 - sync start');

setTimeout(() => console.log('4 - macrotask'), 0);

Promise.resolve()
  .then(() => console.log('3 - microtask'));

console.log('2 - sync end');`,
    output: "1 - sync start\n2 - sync end\n3 - microtask\n4 - macrotask",
    explanation:
      "Lines 1 and 4 run synchronously on the call stack. `setTimeout` registers a macrotask callback; `Promise.resolve().then` queues a microtask. When the synchronous script finishes (stack empty), the event loop drains the microtask queue first — logs '3'. Only then does it pull the next macrotask from the queue — logs '4'.",
    pitfall:
      "`setTimeout(fn, 0)` does not execute 'immediately after the current line' — it executes after the current task (including all queued microtasks) finishes. Many candidates get this wrong in execution order questions.",
    interviewerExpectation: {
      junior:
        "Knows JS is single-threaded and that async callbacks run later. Can describe the basic loop.",
      mid: "Distinguishes microtask queue from macrotask queue. Correctly orders outputs in mixed examples.",
      senior:
        "Explains the render step (between macrotasks in the browser), `requestAnimationFrame` placement, Node.js event loop phases (timers, I/O callbacks, setImmediate, close callbacks), and `process.nextTick` as a microtask-like queue.",
    },
    realWorldUse:
      "Understanding why `setState` in React batches updates, why UI freezes during long sync computations, and why `setTimeout(fn, 0)` is a common (though imperfect) deferral hack.",
    estimatedTime: "1 min",
    interviewFrequency: "Very High",
    tags: ["event-loop", "async"],
    followUp: ["JS014", "JS015"],
    related: ["JS014", "JS015", "JS016", "JS019"],
  },
  {
    id: "JS014",
    file: "js",
    tier: "surface",
    topic: "Event Loop & Async",
    question:
      'What is a Promise and what does it mean for one to be "settled"?',
    quickAnswer:
      "A Promise is an object representing the eventual result of an async operation. Once settled (fulfilled or rejected), it never changes state. `.then()` callbacks always run asynchronously.",
    answer:
      "A Promise is an object representing the eventual result of an async operation. It starts in the pending state and transitions to either fulfilled (with a value) or rejected (with a reason). Once settled — either fulfilled or rejected — it can never change state again. `.then()` registers callbacks for fulfillment, `.catch()` for rejection, and `.finally()` for either. The key insight is that `.then()` callbacks always run asynchronously, even if the Promise is already resolved by the time `.then()` is called.",
    example: `const p = new Promise((resolve, reject) => {
  console.log('1 - executor runs sync');
  resolve(42);
});

p.then(val => console.log('3 - resolved:', val));
console.log('2 - after .then() registration');

// Already-settled promise still runs .then async
const settled = Promise.resolve('immediate');
settled.then(v => console.log('5 -', v));
console.log('4 - still sync');`,
    output:
      "1 - executor runs sync\n2 - after .then() registration\n4 - still sync\n3 - resolved: 42\n5 - immediate",
    explanation:
      "The Promise executor runs synchronously — log 1 appears immediately. `.then()` registers a microtask callback, not a synchronous call. Logs 2 and 4 are synchronous. Once the call stack empties, the microtask queue drains: the `.then()` callbacks for `p` and `settled` run — logs 3 and 5.",
    pitfall:
      "Thinking `resolve()` inside the executor makes `.then()` run synchronously. It doesn't — `.then()` is always async, even for already-resolved promises. This is a spec guarantee that prevents inconsistent behavior.",
    interviewerExpectation: {
      junior:
        "Knows promises represent async results, knows `.then()` / `.catch()`. Can create a basic promise.",
      mid: "Explains the three states, knows `.then()` is always async, can chain promises correctly, knows about unhandled rejection warnings.",
      senior:
        "Discusses promise scheduling (microtask queue), promise chaining mechanics (`.then()` returns a new promise), error propagation through chains, `Promise.all`/`allSettled`/`race`/`any`, and `async/await` as syntactic sugar.",
    },
    realWorldUse:
      "Every `fetch()` call, database query in Node, and file I/O operation returns a Promise. The entire async ecosystem in JavaScript is built on Promises.",
    estimatedTime: "1 min",
    interviewFrequency: "Very High",
    tags: ["promises", "async"],
    followUp: ["JS015", "JS016"],
    related: ["JS013", "JS015", "JS016", "JS017", "JS018", "JS019"],
  },
  {
    id: "JS015",
    file: "js",
    tier: "midground",
    topic: "Event Loop & Async",
    question:
      "Why do Promise callbacks execute before `setTimeout` callbacks even when both are already ready?",
    quickAnswer:
      "Promises use the microtask queue; `setTimeout` uses the macrotask queue. The event loop drains the entire microtask queue after every macrotask before pulling the next macrotask.",
    answer:
      "Because Promises use the microtask queue, and `setTimeout` uses the macrotask (task) queue. The event loop's rule is: after every macrotask completes, drain the entire microtask queue before picking up the next macrotask. So `.then()` handlers fire between macrotasks — always before the next `setTimeout` callback, regardless of registration order or whether the Promise was already resolved.",
    example: `setTimeout(() => console.log('setTimeout 1'), 0);
setTimeout(() => console.log('setTimeout 2'), 0);

Promise.resolve()
  .then(() => console.log('promise 1'))
  .then(() => console.log('promise 2'));

console.log('sync');`,
    output: "sync\npromise 1\npromise 2\nsetTimeout 1\nsetTimeout 2",
    explanation:
      "The synchronous code runs first. When the call stack empties, the engine checks the microtask queue: `promise 1` runs, then — because it resolves — `promise 2` is added as a new microtask and runs immediately before any macrotask is processed. Only after the microtask queue is fully empty does the event loop pick `setTimeout 1`, then `setTimeout 2`.",
    pitfall:
      "Assuming that a `setTimeout` registered before a Promise will always run first because it was 'registered first'. Queue priority, not registration order, determines execution.",
    interviewerExpectation: {
      junior:
        "Knows promises run before setTimeout. May not know the queue names.",
      mid: "Correctly uses the terms microtask and macrotask queue. Can predict output for mixed examples.",
      senior:
        "Explains that a microtask that schedules another microtask runs before any macrotask (starvation risk). Knows `queueMicrotask()` as a direct API for scheduling microtasks.",
    },
    realWorldUse:
      "React's state batching (v17 and earlier) uses microtask timing to batch within a single event handler. `MutationObserver` callbacks run as microtasks, not macrotasks.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["event-loop", "microtasks", "promises"],
    followUp: ["JS019"],
    related: ["JS013", "JS016", "JS019"],
  },
  {
    id: "JS016",
    file: "js",
    tier: "midground",
    topic: "Event Loop & Async",
    question: "What's the difference between a microtask and a macrotask?",
    quickAnswer:
      "Microtasks (Promises, queueMicrotask) all drain completely before the next macrotask runs. Macrotasks (setTimeout, setInterval, I/O) run one per event loop turn.",
    answer:
      "Microtasks — Promise callbacks and `queueMicrotask()` — are processed immediately after the current task, before any rendering or the next macrotask. The entire microtask queue is drained in one shot: if a microtask queues another microtask, that one also runs before control returns. Macrotasks — `setTimeout`, `setInterval`, I/O, UI events — are processed one per event loop turn, with the full microtask queue flushed between each. This is why an infinite microtask loop will starve the event loop completely, while an infinite `setTimeout` loop won't.",
    example: `// Infinite microtask loop — DANGER: starves the event loop
// (Do NOT run this in production)
// function infiniteMicro() { Promise.resolve().then(infiniteMicro); }

// Safe demo: microtask chain vs macrotask interleaving
let log = [];
setTimeout(() => log.push('macro'), 0);
Promise.resolve()
  .then(() => { log.push('micro1'); })
  .then(() => { log.push('micro2'); });
// After script: micro1 → micro2 → macro
setTimeout(() => console.log(log.join(' → ')), 50);`,
    output: "micro1 → micro2 → macro",
    explanation:
      "Both microtasks queue up and drain completely (micro1, then micro2) before the macrotask (macro) runs. The second `setTimeout` at 50ms just gives us time to read the fully populated `log` array.",
    pitfall:
      "Thinking that if you call `Promise.resolve().then(fn)` inside another `.then()`, `fn` will run before the next `setTimeout`. It will — but this can cause infinite microtask loops that freeze the page. Never create unbounded microtask recursion.",
    interviewerExpectation: {
      junior:
        "Knows microtasks run before macrotasks. Can name examples of each.",
      mid: "Explains the drain-completely rule, knows the starvation risk of infinite microtask loops, names `queueMicrotask` as the direct API.",
      senior:
        "Describes the rendering step (in browsers, rendering happens between macrotasks but after microtasks), `requestAnimationFrame` position in the loop, and how Node.js phases differ (nextTick queue is even higher priority than microtasks).",
    },
    realWorldUse:
      "`MutationObserver` (microtask) vs `ResizeObserver` (macrotask-like). Vue's `nextTick` uses `Promise.resolve()` to schedule DOM updates as microtasks. React 18 scheduler uses macrotasks for time-slicing.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["event-loop", "microtasks"],
    related: ["JS013", "JS015", "JS019"],
  },
  {
    id: "JS017",
    file: "js",
    tier: "midground",
    topic: "Event Loop & Async",
    question: "What does `async/await` desugar to under the hood?",
    quickAnswer:
      "`async` functions return a Promise. Each `await` pauses the function and schedules the continuation as a microtask when the awaited Promise settles. It's syntactic sugar over generator + Promise chains.",
    answer:
      "An `async` function implicitly wraps its return value in `Promise.resolve()` and returns a Promise. Each `await` is a yield point — control returns to the caller, and the code after `await` is scheduled as a microtask continuation once the awaited Promise settles. It's syntactic sugar over generator functions and Promises: the runtime suspends the function, stores the continuation, and resumes it when the Promise resolves. Importantly, `await` only suspends the async function itself, not the thread — other code continues running.",
    example: `async function fetchData() {
  console.log('2 - before await');
  const result = await Promise.resolve(42);
  console.log('4 - after await:', result);
  return result * 2;
}

console.log('1 - start');
const p = fetchData();
console.log('3 - after fetchData() call, still sync');
p.then(v => console.log('5 - resolved:', v));`,
    output:
      "1 - start\n2 - before await\n3 - after fetchData() call, still sync\n4 - after await: 42\n5 - resolved: 84",
    explanation:
      "Calling `fetchData()` runs synchronously up to the first `await`. At that point the function suspends and returns the pending Promise. Log 3 runs synchronously. The microtask queue then resumes `fetchData` after the awaited promise resolves — log 4. The function returns `84`, resolving `p` — log 5 fires in the next microtask.",
    pitfall:
      "Thinking `await` is 'just `.then()`'. There are subtle differences: `await` always inserts at least one microtask tick even for already-resolved promises. Multiple `await`s in series add a microtask tick for each. This can cause subtle timing differences vs equivalent `.then()` chains.",
    interviewerExpectation: {
      junior:
        "Can write `async/await` correctly. Knows it makes async code look synchronous.",
      mid: "Understands the desugaring: `async` → returns Promise, `await` → suspends + microtask resume. Can convert between Promise chains and async/await.",
      senior:
        "Discusses top-level `await` in ESM, error handling with `try/catch` vs `.catch()`, `await` inside loops (sequential vs `Promise.all` for parallel), and the extra microtask tick behavior.",
    },
    realWorldUse:
      "Every modern async function in Node.js and the browser. API calls, database queries, file I/O in Node, any sequential async workflow.",
    estimatedTime: "1 min",
    interviewFrequency: "Very High",
    tags: ["async-await", "promises"],
    related: ["JS014", "JS015", "JS018", "JS020"],
  },
  {
    id: "JS018",
    file: "js",
    tier: "midground",
    topic: "Event Loop & Async",
    question:
      "What does `Promise.all` do, and how does it differ from `Promise.allSettled`?",
    quickAnswer:
      "`Promise.all` rejects immediately if any promise rejects. `Promise.allSettled` always waits for all promises and returns each outcome — success or failure — in an array.",
    answer:
      "`Promise.all` takes an array of Promises and returns a new Promise that fulfills when all of them fulfill, with an array of their results. If any single Promise rejects, `Promise.all` rejects immediately with that reason — the other Promises are not cancelled, but their results are ignored. `Promise.allSettled` waits for all Promises to settle regardless of outcome and returns an array of `{ status, value }` or `{ status, reason }` objects. Use `allSettled` when you need to know the outcome of every Promise even if some fail.",
    example: `// Promise.all — fails fast
Promise.all([
  Promise.resolve(1),
  Promise.reject('error'),
  Promise.resolve(3),
]).catch(e => console.log('all rejected:', e));

// Promise.allSettled — always completes
Promise.allSettled([
  Promise.resolve(1),
  Promise.reject('error'),
  Promise.resolve(3),
]).then(results => {
  results.forEach(r => console.log(r.status, r.value ?? r.reason));
});`,
    output: "all rejected: error\nfulfilled 1\nrejected error\nfulfilled 3",
    explanation:
      "`Promise.all` rejects as soon as the second promise rejects with `'error'`. The other promises still run, but their results are discarded. `Promise.allSettled` waits for all three and reports each outcome individually — fulfilled with the value or rejected with the reason.",
    pitfall:
      "Thinking `Promise.all` cancels the other promises when one rejects. It doesn't — Promises are not cancellable (without `AbortController`). The other operations keep running; you just don't get their results. This can waste resources and cause side effects.",
    interviewerExpectation: {
      junior:
        "Knows `Promise.all` resolves when all resolve and rejects on first failure.",
      mid: "Explains `allSettled`, knows `Promise.race` (first to settle wins) and `Promise.any` (first to fulfill wins, ignores rejections unless all reject).",
      senior:
        "Chooses the right combinator for the use case: `all` for must-succeed dependencies, `allSettled` for optional parallel operations, `race` for timeout patterns, `any` for redundancy/fallback.",
    },
    realWorldUse:
      "`Promise.all` for loading all required data before rendering a page. `Promise.allSettled` for a batch operation where partial failure is acceptable (upload 10 files, report which failed).",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["promises", "promise-combinators"],
    related: ["JS014", "JS017", "JS057"],
  },
  {
    id: "JS019",
    file: "js",
    tier: "bedrock",
    topic: "Event Loop & Async",
    question:
      "Trace the exact console output: `console.log(1); setTimeout(() => console.log(2), 0); Promise.resolve().then(() => console.log(3)).then(() => console.log(4)); console.log(5);`",
    quickAnswer:
      "1, 5, 3, 4, 2. Sync runs first (1, 5), then microtasks drain (3 fires, queues 4, then 4 fires), then macrotask (2).",
    answer:
      "Output: `1`, `5`, `3`, `4`, `2`. The two synchronous `console.log` calls run first — `1` then `5`. When the call stack empties, the microtask queue drains: the first `.then` fires, logging `3`, and in doing so queues the second `.then` as a new microtask, so `4` runs next — still before any macrotask. Only after the microtask queue is fully empty does the event loop pull the `setTimeout` callback, logging `2` last.",
    example: `console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve()
  .then(() => console.log(3))
  .then(() => console.log(4));
console.log(5);`,
    output: "1\n5\n3\n4\n2",
    explanation:
      "Step 1: `console.log(1)` — sync → prints 1. Step 2: `setTimeout` — registers macrotask with 0ms delay. Step 3: `Promise.resolve().then(()=>log(3))` — queues microtask A. Step 4: `.then(()=>log(4))` chains — queued when A resolves. Step 5: `console.log(5)` — sync → prints 5. Stack empties → microtask queue: A runs → prints 3, queues B. B runs → prints 4. Microtask queue empty → event loop → macrotask: prints 2.",
    pitfall:
      "Predicting `1 2 3 4 5` (all-synchronous thinking) or `1 5 2 3 4` (thinking setTimeout runs before microtasks). The chain `.then().then()` is the key: the second `.then()` doesn't queue until the first one resolves.",
    interviewerExpectation: {
      junior: "Gets 1 and 5 right. Often puts 2 before 3 and 4.",
      mid: "Gets the full order correct. Explains microtask-before-macrotask.",
      senior:
        "Walks through step by step, names each phase, explains why chained `.then()` adds microtasks incrementally rather than all at once, and could extend the trace with `async/await` or nested promises.",
    },
    realWorldUse:
      "This exact pattern appears in every technical JS interview. Understanding it is the entry point to debugging asynchronous race conditions in production code.",
    estimatedTime: "2 min",
    interviewFrequency: "Very High",
    tags: ["event-loop", "microtasks"],
    related: ["JS013", "JS015", "JS016"],
  },
  {
    id: "JS020",
    file: "js",
    tier: "bedrock",
    topic: "Event Loop & Async",
    question:
      "Why doesn't `await` work inside a `forEach` callback, and what should you use instead?",
    quickAnswer:
      "`forEach` ignores the Promise returned by the async callback. Use `for...of` for sequential execution or `Promise.all(array.map(async fn))` for parallel.",
    answer:
      "`forEach` passes a regular function as the callback. If you mark that callback `async`, you get an async function — but `forEach` doesn't await it; it fires each callback synchronously and ignores the returned Promise. So your awaits run, but `forEach` has already moved on and your outer function returns before the async work finishes. The fix: use `for...of` with `await` if you need sequential execution, or `await Promise.all(array.map(async item => ...))` if operations can run in parallel.",
    example: `async function processItems(items) {
  // Bug: forEach doesn't await the callbacks
  items.forEach(async (item) => {
    const result = await fetch(\`/api/\${item}\`);
    // This runs — but nobody waits for it
  });
  console.log('forEach done — but async work is still running!');

  // Fix 1: sequential with for...of
  for (const item of items) {
    await doWork(item);
  }

  // Fix 2: parallel with Promise.all
  await Promise.all(items.map(async (item) => doWork(item)));
}

async function doWork(x) {
  return new Promise(r => setTimeout(() => { console.log(x); r(); }, 10));
}

processItems([1, 2, 3]);`,
    output: "forEach done — but async work is still running!\n1\n2\n3",
    explanation:
      "`forEach` calls each async callback, gets back a pending Promise, and ignores it. The async work starts but `forEach` returns without waiting. With `for...of`, `await` in the loop body suspends the enclosing `async` function per item. With `Promise.all + map`, all async operations start simultaneously and we await their combined completion.",
    pitfall:
      "Using `Array.prototype.reduce` with async callbacks has the same problem. You need to accumulate promises manually: `array.reduce(async (accP, item) => { const acc = await accP; ... }, Promise.resolve([]))` — which is usually less readable than `for...of`.",
    interviewerExpectation: {
      junior: "Knows `forEach` doesn't await. May not know the fix.",
      mid: "Explains why (forEach ignores returned Promise), gives both fixes (sequential vs parallel), and picks the right one based on whether operations are independent.",
      senior:
        "Discusses error handling differences (`for...of` throws on first failure; `Promise.all` fails fast; `Promise.allSettled` doesn't), concurrency limiting (processing N items at a time), and `p-limit` or manual chunking for rate-limited APIs.",
    },
    realWorldUse:
      "Processing an array of user IDs to fetch profiles, uploading a list of files, applying migrations to a list of records — all common Node.js patterns where this bug silently produces incorrect behavior.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["async-await", "iteration"],
    related: ["JS017", "JS018", "JS034"],
  },

  // ─── Coercion & Equality ─────────────────────────────────────────────────
  {
    id: "JS021",
    file: "js",
    tier: "surface",
    topic: "Coercion & Equality",
    question: "What's the difference between `==` and `===`?",
    quickAnswer:
      "`===` compares type and value — no conversion. `==` converts operands to a common type first, which produces surprising results like `0 == false` being `true`.",
    answer:
      "`===` (strict equality) compares type and value — no conversion happens. If the types differ, it returns `false`. `==` (abstract equality) performs type coercion first: if the types don't match, it converts one or both operands according to a set of rules before comparing. The result can be surprising — `0 == false` is `true`, `'' == false` is `true`, `null == undefined` is `true`. The general advice is to use `===` unless you have a specific reason to lean on coercion.",
    example: `console.log(0 === false);   // false — different types
console.log(0 == false);    // true  — false → 0, then 0 == 0
console.log('' === false);  // false
console.log('' == false);   // true  — both → 0
console.log(null == undefined);  // true  — spec special case
console.log(null === undefined); // false`,
    output: "false\ntrue\nfalse\ntrue\ntrue\nfalse",
    explanation:
      "`===` never coerces — types must match. `==` applies the Abstract Equality Comparison algorithm: booleans convert to numbers, strings compare to numbers via `Number()`, `null` and `undefined` are equal to each other and nothing else. The coercion chain for `'' == false`: `false` → `0`, then `''` → `0`, then `0 == 0` → `true`.",
    pitfall:
      "Using `==` to check for `null` is actually useful — `val == null` is `true` for both `null` and `undefined` and nothing else. Many style guides allow this one exception while banning `==` everywhere else.",
    interviewerExpectation: {
      junior: "Knows `===` doesn't coerce. Can name a couple of `==` gotchas.",
      mid: "Explains the coercion algorithm at a high level, names the `null == undefined` special case, and knows when `==` is intentionally useful.",
      senior:
        "Traces through the Abstract Equality Comparison spec steps. Discusses ESLint `eqeqeq` rule and team conventions.",
    },
    realWorldUse:
      "ESLint `eqeqeq` rule enforces `===` in codebases. The `== null` pattern for nullish checks is common in utility libraries.",
    estimatedTime: "1 min",
    interviewFrequency: "Very High",
    tags: ["equality", "coercion"],
    followUp: ["JS022", "JS023"],
    related: ["JS022", "JS023", "JS024", "JS025"],
  },
  {
    id: "JS022",
    file: "js",
    tier: "surface",
    topic: "Coercion & Equality",
    question: "What is type coercion in JavaScript?",
    quickAnswer:
      "Type coercion is JavaScript automatically converting a value to a different type when an operation expects it. Explicit coercion is when you do it yourself with `Number()`, `String()`, etc.",
    answer:
      "Type coercion is the automatic conversion of a value from one type to another when an operation expects a different type. JavaScript does this implicitly in many contexts — using `+` with a string converts the other operand to a string; using a value in a boolean context converts it to `true` or `false`; `==` converts operands before comparing. Explicit coercion is when you do it yourself: `Number('42')`, `String(val)`, `Boolean(0)`. Implicit coercion follows predictable rules, but those rules aren't always obvious.",
    example: `// Implicit coercion
console.log(1 + '2');     // '12' — number coerced to string
console.log('5' - 2);     // 3   — string coerced to number
console.log(true + 1);    // 2   — true → 1
console.log(false + '');  // 'false' — false → 'false' via toString

// Explicit coercion
console.log(Number('42')); // 42
console.log(Number(''));   // 0
console.log(Number(null)); // 0
console.log(Number(undefined)); // NaN`,
    output: "12\n3\n2\nfalse\n42\n0\n0\nNaN",
    explanation:
      "The `+` operator prefers string concatenation when either operand is a string. The `-` operator is numeric-only, so it coerces the string. `true` is `1`, `false` is `0` in numeric contexts. `Number(null)` is `0` (spec rule) but `Number(undefined)` is `NaN` — a common gotcha.",
    pitfall:
      "`Number(null)` is `0` but `Number(undefined)` is `NaN`. This surprises candidates who expect both to be `0` or `NaN`. Also: `+[]` is `0`, `+{}` is `NaN`.",
    interviewerExpectation: {
      junior:
        "Can explain what coercion means and give a basic example with `+`.",
      mid: "Distinguishes implicit vs explicit coercion, knows the `+` string rule, explains `Number()` edge cases.",
      senior:
        "Traces through ToPrimitive, ToNumber, ToString abstract operations. Explains coercion in equality comparisons and conditionals.",
    },
    realWorldUse:
      "Template literals, conditional checks, form input values (always strings), URL params, API responses where types may not match expected.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["coercion", "types"],
    related: ["JS021", "JS023", "JS024", "JS025"],
  },
  {
    id: "JS023",
    file: "js",
    tier: "midground",
    topic: "Coercion & Equality",
    question: "Why does `[] == false` evaluate to `true`?",
    quickAnswer:
      "Three coercions: `false` → `0`, then `[]` → `''` via ToPrimitive, then `''` → `0`. Finally `0 == 0` is `true`.",
    answer:
      "The Abstract Equality Comparison algorithm fires: `false` gets converted to `0` first (boolean-to-number). Now you have `[] == 0`. An object compared to a number triggers ToPrimitive on the object — for arrays, that calls `.toString()`, giving `''`. Now you have `'' == 0`. String-to-number converts `''` to `0`. Finally `0 == 0` is `true`. Three coercions, none of which you asked for.",
    example: `console.log([] == false);  // true
console.log([] == 0);      // true  — [] → '' → 0
console.log('' == 0);      // true  — '' → 0
console.log([] == '');     // true  — [] → ''

// But:
console.log(Boolean([]));  // true — [] is truthy!
// So [] is truthy but [] == false. Both true at once.
if ([]) console.log('[] is truthy'); // prints`,
    output: "true\ntrue\ntrue\ntrue\ntrue\n[] is truthy",
    explanation:
      "The paradox: `[]` is truthy (non-null object), yet `[] == false` is `true`. The reason is that `if ([])` uses the ToBoolean operation (objects are always truthy), while `== false` uses the Abstract Equality algorithm (which converts `false` to `0`, then converts `[]` via ToPrimitive to `''`, then to `0`).",
    pitfall:
      "Concluding `[] == false` means `[]` is falsy. It's not. ToBoolean and the `==` algorithm use different conversion paths. This is exactly why `===` is preferred — it never coerces.",
    interviewerExpectation: {
      junior: "Knows the result is `true` but struggles to explain why.",
      mid: "Can trace through the three coercion steps. Knows about ToPrimitive.",
      senior:
        "Traces the full spec algorithm, explains ToPrimitive hint differences (number vs string), and can describe when `valueOf` is called vs `toString`.",
    },
    realWorldUse:
      "This is a classic interview trap. Understanding it deeply signals mastery of JS's type system — the same mechanisms cause bugs in form validation and API data processing.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["coercion", "equality"],
    followUp: ["JS024"],
    related: ["JS021", "JS022", "JS024"],
  },
  {
    id: "JS024",
    file: "js",
    tier: "midground",
    topic: "Coercion & Equality",
    question:
      "What are falsy values in JavaScript? Which ones trip up developers most?",
    quickAnswer:
      "The 8 falsy values: `false`, `0`, `-0`, `0n`, `''`, `null`, `undefined`, `NaN`. Everything else — including `[]`, `{}`, `'0'` — is truthy.",
    answer:
      "The complete falsy set: `false`, `0`, `-0`, `0n` (BigInt zero), `''` (empty string), `null`, `undefined`, and `NaN`. Everything else is truthy — including `[]`, `{}`, `'0'`, and `'false'`. The common traps: empty array and empty object are truthy, so `if ([])` passes. `'0'` is truthy but `Number('0')` is `0` which is falsy. `NaN` is falsy and doesn't equal itself — `NaN === NaN` is `false` — so the only reliable NaN check is `Number.isNaN()`.",
    example: `const values = [false, 0, -0, 0n, '', null, undefined, NaN];
values.forEach(v => console.log(String(v), '→', Boolean(v)));

// Tricky truthy values
console.log(Boolean([]));     // true
console.log(Boolean({}));     // true
console.log(Boolean('0'));    // true
console.log(Boolean('false')); // true

// NaN self-inequality
console.log(NaN === NaN);         // false
console.log(Number.isNaN(NaN));   // true`,
    output:
      "false → false\n0 → false\n0 → false\n0 → false\n → false\nnull → false\nundefined → false\nNaN → false\ntrue\ntrue\ntrue\ntrue\nfalse\ntrue",
    explanation:
      "Every value in the falsy list converts to `false` via ToBoolean. All objects (including `[]` and `{}`) are truthy regardless of content. `'0'` is a non-empty string — truthy. `NaN !== NaN` is a spec quirk: IEEE 754 defines NaN as not equal to anything including itself. `Number.isNaN` is the correct check; the global `isNaN` coerces its argument first which produces false positives.",
    pitfall:
      "Using `if (value)` to check 'does this number exist' — the check fails for `0`, which is a perfectly valid number. Use `value != null` or `value !== undefined` to check for presence.",
    interviewerExpectation: {
      junior: "Can name most falsy values. May miss `-0`, `0n`.",
      mid: "Names all 8, identifies the `[]`/`{}` truthy trap, explains NaN self-inequality.",
      senior:
        "Explains `Object.is` (which treats `NaN === NaN` as `true` and `-0 !== 0`), connects to React conditional rendering bugs where `0` renders as `0` in JSX.",
    },
    realWorldUse:
      "React renders `{count && <Component />}` — if `count` is `0`, it renders `0` to the DOM (falsy, short-circuits, but `0` is a valid render output). Fix: `{count > 0 && <Component />}`.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["coercion", "falsy"],
    related: ["JS021", "JS022", "JS047"],
  },
  {
    id: "JS025",
    file: "js",
    tier: "bedrock",
    topic: "Coercion & Equality",
    question:
      "Trace the result of `{} + []`, `[] + {}`, and `[] + []`. Why does each differ?",
    quickAnswer:
      "`{} + []` at statement level = `0` (`{}` parsed as block, `+[]` unary). `[] + {}` = `'[object Object]'`. `[] + []` = `''`.",
    answer:
      "`{} + []` at the statement level: the `{}` is parsed as an empty block, not an object literal, so this is effectively `+[]`. The unary `+` triggers ToNumber on `[]`, which calls `.toString()` → `''`, then `Number('')` → `0`. Result: `0`. `[] + {}`: both sides trigger ToPrimitive — `[].toString()` → `''`, `{}.toString()` → `'[object Object]'`. String concatenation wins. Result: `'[object Object]'`. `[] + []`: both convert to `''`. Result: `''`. The first case is only `0` at the statement level; inside an expression like `x = {} + []`, the `{}` is now an object and you get `'[object Object]'`.",
    example: `// Statement level — {} is a block
console.log({} + []);  // 0

// Expression level — {} is an object
const a = {} + [];
console.log(a);  // '[object Object]'

console.log([] + {});  // '[object Object]'
console.log([] + []);  // ''

// Why:
console.log([].toString());   // ''
console.log({}.toString());   // '[object Object]'
console.log(Number(''));       // 0`,
    output: "0\n[object Object]\n[object Object]\n\n\n[object Object]\n0",
    explanation:
      "The parser determines context: at statement level, `{` starts a block. Inside an expression, `{` starts an object. The `+` operator with two operands prefers string concatenation if either ToPrimitive result is a string. `[].toString()` returns `''`; `{}.toString()` returns `'[object Object]'`. Concatenating them gives the result.",
    pitfall:
      "Running `{} + []` in browser DevTools vs in a script gives different results. DevTools wraps the input in `()` implicitly, making `{}` an object expression. In a script, `{}` at the start of a statement is a block.",
    interviewerExpectation: {
      junior: "Cannot trace these without help.",
      mid: "Gets `[] + {}` and `[] + []` correct. May miss the block-vs-object distinction for `{} + []`.",
      senior:
        "Explains the parser ambiguity, ToPrimitive algorithm with hint, why `+` uses string preference, and the DevTools context difference.",
    },
    realWorldUse:
      "Pure interview question demonstrating deep understanding of JS parsing and coercion. The same ToPrimitive mechanism matters in template literals and comparison operators.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["coercion", "operators"],
    related: ["JS021", "JS022", "JS023"],
  },

  // ─── Modules (CJS/ESM) ───────────────────────────────────────────────────
  {
    id: "JS026",
    file: "js",
    tier: "surface",
    topic: "Modules (CJS/ESM)",
    question: "What's the difference between CommonJS and ES modules?",
    quickAnswer:
      "CJS uses `require`/`module.exports`, is synchronous and dynamic. ESM uses `import`/`export`, is static and async, enabling tree-shaking and live bindings.",
    answer:
      'CommonJS (`require`/`module.exports`) is synchronous, dynamic, and runtime-evaluated — you can `require()` inside an `if` block or with a computed path. ES modules (`import`/`export`) are static and asynchronous: imports are resolved before code runs, which enables tree-shaking and live bindings. ESM runs in strict mode by default; CJS doesn\'t. In Node, `.cjs` forces CommonJS, `.mjs` forces ESM, and `"type": "module"` in `package.json` makes `.js` files ESM.',
    example: `// CommonJS (Node.js default)
const fs = require('fs');                  // synchronous
const mod = require(\`./\${dynamicPath}\`);   // dynamic path OK

// ES Module
import fs from 'fs';                       // static — resolved before execution
// import mod from \`./\${dynamicPath}\`;   // SyntaxError — not allowed
import('./dynamic').then(m => m.default);  // dynamic import OK (returns Promise)

// Named exports
// CJS
module.exports = { add, subtract };
// ESM
export { add, subtract };
export default function main() {}`,
    output: "// (module system comparison — no console output)",
    explanation:
      "CJS `require()` is a function call evaluated at runtime — you can put it anywhere. ESM `import` declarations are parsed before any code runs, which lets bundlers perform static analysis (tree-shaking, circular dep detection). Dynamic `import()` is the ESM escape hatch for runtime loading.",
    pitfall:
      "Mixing CJS and ESM in a project. You cannot `require()` a `.mjs` file; you cannot use top-level `import` in a `.cjs` file. The interop is via dynamic `import()` from CJS or using bundler transforms.",
    interviewerExpectation: {
      junior: "Knows the syntax difference. May not know why ESM is preferred.",
      mid: "Explains static vs dynamic, tree-shaking benefit, strict mode default, Node file extension conventions.",
      senior:
        "Discusses live bindings, circular dependency behavior differences, `__dirname`/`__filename` unavailable in ESM, `import.meta.url` as the ESM equivalent.",
    },
    realWorldUse:
      "Every modern bundler (Webpack, Vite, Rollup) uses ESM for tree-shaking. Node.js projects choose based on ecosystem compatibility. Publishing npm packages in dual CJS/ESM format.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["modules", "esm", "commonjs"],
    followUp: ["JS027", "JS028"],
    related: ["JS027", "JS028", "JS029"],
  },
  {
    id: "JS027",
    file: "js",
    tier: "midground",
    topic: "Modules (CJS/ESM)",
    question:
      'What does "live binding" mean in ES modules, and why doesn\'t CJS have it?',
    quickAnswer:
      "ESM importers get a live read-only view of the exported binding. If the exporter reassigns the variable, importers see the new value immediately. CJS gives you a value snapshot at `require()` time.",
    answer:
      "When an ESM module exports a variable, importers get a live read-only view of that binding — if the exporting module reassigns the variable, all importers immediately see the new value. CJS works differently: `require()` evaluates the module and returns a snapshot of `module.exports` at that moment. If the exporting module later mutates `module.exports`, existing importers still hold the old reference. Live bindings make ESM cyclic dependencies safer and enable patterns like exported counters that update across module boundaries.",
    example: `// counter.mjs
export let count = 0;
export function increment() { count++; }

// main.mjs
import { count, increment } from './counter.mjs';
console.log(count); // 0
increment();
console.log(count); // 1 — live binding, sees updated value

// CJS equivalent would NOT work the same:
// const { count } = require('./counter');
// increment(); // count still 0 — snapshot, not live`,
    output: "0\n1",
    explanation:
      "In ESM, `count` is not copied into the importer's scope — it's a live binding into the exporter's module scope. When `increment()` mutates `count` in the exporter, the importer's `count` reference updates immediately. In CJS, `const { count } = require('./counter')` creates a local variable holding the value `0` at that moment — a copy, not a live reference.",
    pitfall:
      "ESM live bindings are read-only from the importer's perspective. You cannot do `count++` in the importer — that throws a TypeError. Only the exporting module can write to its exported bindings.",
    interviewerExpectation: {
      junior: "Not expected to know live bindings at this level.",
      mid: "Can explain the concept and contrast with CJS snapshot behavior. Knows bindings are read-only in importers.",
      senior:
        "Explains how live bindings enable circular ESM imports (each module sees the other's exports as they get defined), and why CJS circular deps produce `{}` instead.",
    },
    realWorldUse:
      "Shared state across modules (counters, flags), plugin systems where a module exports a mutable registry. Tree-shaking analysis relies on live bindings to track which exports are actually used.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["modules", "esm", "live-binding"],
    related: ["JS026", "JS028", "JS029"],
  },
  {
    id: "JS028",
    file: "js",
    tier: "midground",
    topic: "Modules (CJS/ESM)",
    question: "Why can't you `require()` an ES module in Node?",
    quickAnswer:
      "`require()` is synchronous; ESM loading is asynchronous. They are fundamentally incompatible. Use dynamic `import()` from CJS to load an ESM module.",
    answer:
      "Because `require()` is synchronous and ESM loading is asynchronous — the module graph must be parsed, linked, and evaluated in steps that CJS's single synchronous call can't accommodate. Node evaluates `require()` completely before returning, but ESM modules can have top-level `await` and require async linkage. Node will throw `ERR_REQUIRE_ESM`. The workaround is dynamic `import()`, which is async and works from CJS. You also can't `await import()` at the top level in CJS — it must be inside an async function.",
    example: `// In a .cjs file:
// require('./esm-module.mjs'); // throws ERR_REQUIRE_ESM

// Correct workaround using dynamic import
async function loadESM() {
  const { default: fn } = await import('./esm-module.mjs');
  fn();
}
loadESM();

// Top-level await is ESM-only
// await import('./something'); // SyntaxError in CJS`,
    output: "// (runtime behavior — no console output in snippet)",
    explanation:
      "ESM loading has three phases: parse (find all imports), link (connect exports to imports), evaluate (run code). These phases happen asynchronously. CJS `require()` is a single synchronous blocking call — it can't pause for the async phases ESM needs.",
    pitfall:
      "Starting in Node 22, there is experimental support for `require()` of synchronous ESM (modules with no top-level `await`). But this is not stable and not the default. Don't rely on it in production.",
    interviewerExpectation: {
      junior: "Knows you can't directly `require()` an ESM file.",
      mid: "Explains why (sync vs async), knows the `import()` workaround, knows the error message.",
      senior:
        "Discusses the dual package hazard (publishing both CJS and ESM and the edge cases), `exports` field in `package.json` for conditional exports, and the Node.js interop evolution.",
    },
    realWorldUse:
      "Publishing npm packages that must work in both CJS and ESM consumers. Migrating large Node.js codebases from CJS to ESM incrementally.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["modules", "commonjs", "esm"],
    related: ["JS026", "JS027", "JS029"],
  },
  {
    id: "JS029",
    file: "js",
    tier: "bedrock",
    topic: "Modules (CJS/ESM)",
    question: "What happens with circular dependencies in CJS vs ESM?",
    quickAnswer:
      "CJS: circular `require()` returns a partially-evaluated `module.exports` — silently gives you `undefined` for uninitialized exports. ESM: circular imports work but accessing an uninitialized binding throws a `ReferenceError`.",
    answer:
      "In CJS, circular `require()` calls return a partially-evaluated `module.exports`. Module A requires B; B requires A — but at that point A hasn't finished executing, so B gets whatever A has exported so far (possibly an empty object). This silently produces `undefined` for anything exported after the circular require. In ESM, the module system resolves the full graph before executing any code. Circular imports are allowed but you'll get a `ReferenceError` if you try to access a binding before the exporting module has initialized it — the error is explicit rather than silent. The practical fix in both systems is restructuring to extract shared code into a third module.",
    example: `// CJS circular — a.js requires b.js which requires a.js
// a.js: module.exports.x = 1; const b = require('./b'); console.log(b.y);
// b.js: const a = require('./a'); module.exports.y = a.x + 1;
// Result: b.y is NaN because a.x is undefined at the time b.js runs

// ESM circular — handled better with live bindings
// a.mjs: export let x = 1; import { y } from './b.mjs'; console.log(y);
// b.mjs: export let y = 2; import { x } from './a.mjs'; console.log(x);
// ESM links before evaluating — both bindings exist (live), execution order determines init`,
    output: "// (module system behavior — requires file execution)",
    explanation:
      "CJS `require()` is synchronous and returns whatever `module.exports` holds at that instant. If a module hasn't finished setting up its exports when another module requires it circularly, the requirer gets a stale/empty object. ESM creates all bindings first (as uninitialized), links them, then evaluates. If evaluation order causes a binding to be read before its module runs, you get a `ReferenceError` — explicit, not silent.",
    pitfall:
      "Assuming circular dependencies are 'handled' just because Node doesn't throw immediately. The silent `undefined` in CJS circular deps is a common source of hard-to-debug initialization bugs.",
    interviewerExpectation: {
      junior:
        "Knows circular deps can cause problems. May not know the mechanism.",
      mid: "Explains the CJS partial-evaluation behavior and why it produces `undefined`. Knows the fix: extract to a third module.",
      senior:
        "Compares both systems, explains ESM's binding-before-evaluation approach, discusses real-world circular dep scenarios in large monorepos and how bundlers handle them.",
    },
    realWorldUse:
      "Circular dependencies in large React apps (components importing from shared utils that import from components). Bundler tools like Webpack warn about them; ESLint `import/no-cycle` catches them statically.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["modules", "circular-deps"],
    related: ["JS026", "JS027", "JS028"],
  },

  // ─── Memory & Garbage Collection ─────────────────────────────────────────
  {
    id: "JS030",
    file: "js",
    tier: "surface",
    topic: "Memory & Garbage Collection",
    question: "How does JavaScript's garbage collector decide what to free?",
    quickAnswer:
      "Mark-and-sweep: starting from GC roots (global, call stack, active closures), the collector marks everything reachable. Anything unreachable gets freed.",
    answer:
      "Modern engines use mark-and-sweep. Starting from GC roots — the global object, the current call stack, active closures — the collector marks everything it can reach by following object references. Anything not reachable is considered dead and eligible for collection. An object isn't freed because you're \"done\" with it; it's freed when nothing in the running program can reach it anymore. This means even large objects stay alive as long as one reference to them exists anywhere in a live closure or scope.",
    example: `function createHeavy() {
  const bigArray = new Array(1_000_000).fill(0); // ~8MB
  return function() {
    // bigArray is reachable via this closure — NOT collected
    return bigArray.length;
  };
}

const fn = createHeavy();
// bigArray: reachable (fn closes over it) — lives in memory
console.log(fn()); // 1000000

// fn = null;
// Now bigArray is unreachable — eligible for GC`,
    output: "1000000",
    explanation:
      "After `createHeavy()` returns, its stack frame is gone. But `fn` is a closure that references `bigArray`, making it reachable from a GC root (the variable `fn` in the outer scope). The GC traces: root → `fn` → closure environment → `bigArray`. All reachable. Set `fn = null` and the chain breaks — GC can collect `bigArray`.",
    pitfall:
      "Thinking that when a function returns, all its local variables are freed. They aren't if a closure was returned or stored elsewhere. The GC is purely reference-based — it doesn't know about 'logical ownership'.",
    interviewerExpectation: {
      junior: "Knows JS has automatic GC and roughly what it does.",
      mid: "Explains mark-and-sweep, GC roots, and why closures keep things alive.",
      senior:
        "Discusses generational GC (young/old heap), incremental marking to avoid pauses, `WeakRef` for GC-friendly references, and DevTools Memory tab profiling.",
    },
    realWorldUse:
      "Memory profiling in Chrome DevTools. Understanding why server-side Node.js processes grow in memory over time. React component lifecycle and cleanup in `useEffect` return functions.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["garbage-collection", "memory"],
    related: ["JS031", "JS032", "JS033"],
  },
  {
    id: "JS031",
    file: "js",
    tier: "midground",
    topic: "Memory & Garbage Collection",
    question: "What causes a memory leak in JavaScript?",
    quickAnswer:
      "Anything that keeps an object reachable longer than it should be: forgotten event listeners, closures capturing large scopes, global variables accumulating data, intervals that never clear.",
    answer:
      "A leak happens when objects stay reachable — and therefore uncollectable — longer than they should. Common causes: event listeners attached to DOM nodes that are removed from the DOM but not from the listener registry; closures that keep references to large objects; global variables that accumulate data; intervals that hold references to outer-scope state. The pattern is almost always an unintentional reference keeping an object alive long after it's logically finished.",
    example: `// Leak 1: forgotten event listener
function addLeak(element) {
  const data = new Array(100_000).fill('x'); // large object
  element.addEventListener('click', function handler() {
    console.log(data.length); // closure keeps data alive
  });
  // element removed from DOM — but listener (and data) still live
}

// Fix: remove listener
element.removeEventListener('click', handler);

// Leak 2: interval referencing outer scope
let cache = {};
const id = setInterval(() => {
  cache[Date.now()] = new Array(1000).fill(0);
}, 100);
// Fix: clearInterval(id) when done`,
    output: "// (runtime memory behavior)",
    explanation:
      "The event listener holds a closure over `data`. Even after the DOM element is removed, the element object (and its listeners, and their closures) remain reachable through the listener registry. The interval keeps running and accumulating entries in `cache` — a classic unbounded growth leak.",
    pitfall:
      "React developers often create leaks by setting state inside an async callback after the component unmounts. The closure still references the component's setState, keeping the component's state (and everything it references) alive.",
    interviewerExpectation: {
      junior: "Names forgotten event listeners and global variables as causes.",
      mid: "Explains the reachability model, names 3-4 causes, and describes fixes for each.",
      senior:
        "Discusses how to detect leaks (Chrome DevTools heap snapshot, allocation timeline), React's cleanup pattern (`useEffect` return function), and Node.js-specific leaks (EventEmitter listeners accumulating).",
    },
    realWorldUse:
      "Long-running SPAs accumulate leaks from navigation that doesn't clean up listeners. Server-side Node.js processes that grow memory over hours/days. `useEffect` cleanup functions in React.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["memory-leaks", "garbage-collection"],
    followUp: ["JS032"],
    related: ["JS030", "JS032", "JS033"],
  },
  {
    id: "JS032",
    file: "js",
    tier: "midground",
    topic: "Memory & Garbage Collection",
    question: "Why can closures cause memory leaks?",
    quickAnswer:
      "A closure keeps the entire enclosing scope alive — including variables the closure never uses. A long-lived closure defined inside a scope with a large object keeps that object in memory indefinitely.",
    answer:
      "A closure holds a reference to its entire enclosing scope — not just the variables it uses. If a long-lived closure (event listener, timer callback, cached function) was defined inside a scope that holds a large object, that object can't be collected even if the closure never touches it. The reference graph just needs one path from a GC root to the object. A common example: a click listener defined inside a function that also created a large `data` array — even if the listener never uses `data`, the scope reference keeps it alive.",
    example: `function setup() {
  const bigData = new Array(1_000_000).fill('x'); // ~1MB
  const smallHelper = 'needed';

  // This closure only uses smallHelper
  // but its scope includes bigData — both stay alive
  document.addEventListener('click', function() {
    console.log(smallHelper);
  });
  // bigData leaks for as long as the listener lives
}

// Fix: extract to separate function scope
function handleClick(helper) {
  return function() { console.log(helper); };
}
const smallHelper = 'needed';
document.addEventListener('click', handleClick(smallHelper));
// bigData is now in a separate scope, collected after setup() returns`,
    output: "// (memory behavior — no console output in snippet)",
    explanation:
      "V8 and other engines do some optimization (only keeping variables that are actually referenced), but this is not guaranteed across engines or in all cases. The safe fix is to not define long-lived closures inside scopes that hold large objects.",
    pitfall:
      "Assuming the JS engine is 'smart enough' to only keep what the closure actually uses. Some engines optimize this, but it's implementation-dependent and not spec-guaranteed. Write code that doesn't rely on GC cleverness.",
    interviewerExpectation: {
      junior:
        "Knows closures keep outer variables alive. Doesn't connect it to leaks.",
      mid: "Explains the scope-retention mechanism. Can identify and fix the leak pattern.",
      senior:
        "Discusses engine-specific optimizations (V8 context slotting), `WeakRef` and `FinalizationRegistry` for weak references, and how to verify leaks with heap snapshots.",
    },
    realWorldUse:
      "React class component event handlers registered in `componentDidMount` without cleanup. Node.js request handler caches that accumulate closures. SDK analytics callbacks.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["closures", "memory-leaks"],
    related: ["JS001", "JS030", "JS031", "JS033"],
  },
  {
    id: "JS033",
    file: "js",
    tier: "bedrock",
    topic: "Memory & Garbage Collection",
    question:
      "`WeakMap` vs `Map` for caching — when does `WeakMap` actually prevent a leak that `Map` wouldn't?",
    quickAnswer:
      "`WeakMap` holds weak references to keys. When the key object becomes unreachable elsewhere, the GC can collect it even if it's still a `WeakMap` key — the entry disappears. `Map` holds strong references, keeping both key and value alive.",
    answer:
      "`WeakMap` holds weak references to its keys. If the only remaining reference to an object is as a key in a `WeakMap`, the GC can still collect it. With a regular `Map`, the map holds a strong reference to both key and value, keeping both alive for as long as the map exists. The case `WeakMap` solves: you're caching computed results keyed on DOM nodes or objects you don't control. When the node is removed and nothing else references it, the `WeakMap` entry disappears automatically. With a `Map`, you'd have to manually delete entries or you leak forever. The trade-off: `WeakMap` keys must be objects (not primitives) and it's not iterable — you can't inspect or clear all entries.",
    example: `const cache = new WeakMap();

function processElement(el) {
  if (cache.has(el)) return cache.get(el);
  const result = expensiveCompute(el);
  cache.set(el, result);
  return result;
}

function expensiveCompute(el) { return el.tagName + '_processed'; }

let div = document.createElement('div');
processElement(div);
console.log(cache.has(div)); // true

div = null; // div no longer referenced anywhere
// GC can now collect the div AND its WeakMap entry
// cache.has(div) would throw — div is now null`,
    output: "true",
    explanation:
      "After `div = null`, the only reference to the element was through `cache` (a `WeakMap`). Because the reference is weak, the GC is free to collect the element. The `WeakMap` entry evaporates automatically. If `cache` were a `Map`, the element would stay alive indefinitely (Map → strong ref → element → reachable).",
    pitfall:
      "Using `WeakMap` for things that don't actually need it (primitive keys, needing iteration). `WeakMap` is not a drop-in for `Map` — it's specifically for object-keyed caches where automatic cleanup is essential.",
    interviewerExpectation: {
      junior: "Has heard of WeakMap but confuses it with Map.",
      mid: "Explains weak references, the auto-cleanup behavior, and the DOM caching use case. Knows WeakMap is not iterable.",
      senior:
        "Discusses `WeakRef` and `FinalizationRegistry` for more granular GC notifications, compares with frameworks' internal caching (React's fiber tree), and knows when NOT to use WeakMap.",
    },
    realWorldUse:
      "React's internal fiber node metadata. Library-level per-element state (drag-and-drop libraries, animation engines). Memoization caches keyed on request objects in Node.js.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["weakmap", "memory-leaks", "garbage-collection"],
    related: ["JS030", "JS031", "JS032", "JS056"],
  },

  // ─── Iterators & Generators ──────────────────────────────────────────────
  {
    id: "JS034",
    file: "js",
    tier: "surface",
    topic: "Iterators & Generators",
    question: "What is the iterator protocol?",
    quickAnswer:
      "An iterator is any object with a `next()` method returning `{ value, done }`. Anything implementing this is consumable by `for...of`, spread, and destructuring.",
    answer:
      "An iterator is any object with a `next()` method that returns `{ value, done }`. `value` is the current element; `done` is `true` when the sequence is exhausted. Anything implementing this protocol can be consumed by `for...of`, spread syntax, destructuring, and `Array.from()`. Separately, an iterable is an object with a `[Symbol.iterator]()` method that returns an iterator. Arrays, strings, Maps, and Sets are built-in iterables.",
    example: `// Manual iterator
function range(start, end) {
  let current = start;
  return {
    next() {
      return current <= end
        ? { value: current++, done: false }
        : { value: undefined, done: true };
    },
    [Symbol.iterator]() { return this; } // also an iterable
  };
}

const iter = range(1, 3);
console.log(iter.next()); // { value: 1, done: false }
console.log(iter.next()); // { value: 2, done: false }
console.log(iter.next()); // { value: 3, done: false }
console.log(iter.next()); // { value: undefined, done: true }

// Works with for...of because it's also an iterable
for (const n of range(1, 3)) console.log(n);`,
    output:
      "{ value: 1, done: false }\n{ value: 2, done: false }\n{ value: 3, done: false }\n{ value: undefined, done: true }\n1\n2\n3",
    explanation:
      "The `next()` method drives the iteration manually. When `done` is `true`, the protocol says the sequence is exhausted. Adding `[Symbol.iterator]()` returning `this` makes the object both an iterator and an iterable — which `for...of` requires (it calls `[Symbol.iterator]()` first, then drives `next()` in a loop).",
    pitfall:
      "An iterator and an iterable are different things. `for...of` requires an iterable (has `[Symbol.iterator]()`). Iterators returned by `[Symbol.iterator]()` need not be the same object — but making them the same (returning `this`) is common for single-use sequences.",
    interviewerExpectation: {
      junior: "Knows `for...of` works on arrays. May not know the protocol.",
      mid: "Explains the iterator protocol and the iterable/iterator distinction. Can implement a custom iterator.",
      senior:
        "Implements iterators and iterables, discusses async iterators (`Symbol.asyncIterator`, `for await...of`), and explains where the protocol is used in Node.js streams.",
    },
    realWorldUse:
      "Node.js Readable streams implement the async iterator protocol. Pagination utilities that lazily fetch next pages. Custom data structures (trees, graphs) exposed as iterables.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["iterators", "protocols"],
    followUp: ["JS035", "JS036"],
    related: ["JS035", "JS036", "JS037", "JS038"],
  },
  {
    id: "JS035",
    file: "js",
    tier: "surface",
    topic: "Iterators & Generators",
    question: "What does `Symbol.iterator` do?",
    quickAnswer:
      "`Symbol.iterator` is the well-known symbol that marks an object as iterable. Any object with a `[Symbol.iterator]()` method can be used in `for...of`, spread, and destructuring.",
    answer:
      "`Symbol.iterator` is a well-known symbol that marks an object as iterable. If an object has a `[Symbol.iterator]()` method that returns a valid iterator, it can be used anywhere the language expects an iterable — `for...of`, spread, destructuring. You can add `[Symbol.iterator]()` to any custom class to make it work with all those contexts. When you write `for (const x of arr)`, the engine calls `arr[Symbol.iterator]()` to get the iterator, then repeatedly calls `.next()` until `done` is `true`.",
    example: `class Range {
  constructor(start, end) {
    this.start = start;
    this.end = end;
  }
  [Symbol.iterator]() {
    let current = this.start;
    const end = this.end;
    return {
      next() {
        return current <= end
          ? { value: current++, done: false }
          : { value: undefined, done: true };
      }
    };
  }
}

const r = new Range(1, 4);
console.log([...r]);         // [1, 2, 3, 4]
const [a, b] = new Range(10, 15);
console.log(a, b);           // 10 11`,
    output: "[1, 2, 3, 4]\n10 11",
    explanation:
      "By defining `[Symbol.iterator]()`, `Range` becomes iterable. Spread (`...r`) calls the iterator protocol, consuming all values into an array. Destructuring `[a, b]` pulls the first two values from the iterator. The class itself is not the iterator — `[Symbol.iterator]()` creates and returns a fresh iterator object each time, so multiple iterations work independently.",
    pitfall:
      "Making the object itself the iterator (returning `this` from `[Symbol.iterator]()`) means it can only be iterated once. For reusable iterables, return a new iterator object each call.",
    interviewerExpectation: {
      junior: "Knows `Symbol.iterator` makes objects work with `for...of`.",
      mid: "Can implement a custom iterable class. Knows the distinction between the iterable and the iterator it produces.",
      senior:
        "Discusses `Symbol.asyncIterator` for async iterables, explains how `for await...of` works with readable streams, and when to implement `return()` on an iterator (for cleanup on early exit).",
    },
    realWorldUse:
      "Custom collection classes (immutable List, ordered Set). Node.js streams. Generators automatically implement `Symbol.iterator`.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["iterators", "symbols"],
    related: ["JS034", "JS036", "JS045"],
  },
  {
    id: "JS036",
    file: "js",
    tier: "midground",
    topic: "Iterators & Generators",
    question: "How does a generator function differ from a regular function?",
    quickAnswer:
      "A generator returns a generator object (iterator) when called — execution doesn't start. Each `yield` pauses it. `.next()` resumes from the last yield. Regular functions run to completion in one call.",
    answer:
      "A generator function (`function*`) doesn't execute when called — it returns a generator object (which is both an iterator and an iterable). Execution starts only when you call `.next()` and runs until it hits a `yield`. Each `yield` pauses execution, returns `{ value, done: false }`, and suspends the function's state. The next `.next()` call resumes from where it left off. A regular function runs to completion in one shot; a generator can be paused and resumed arbitrarily many times.",
    example: `function* counter(start = 0) {
  while (true) {
    const reset = yield start++;
    if (reset) start = 0;
  }
}

const gen = counter(1);
console.log(gen.next().value);       // 1
console.log(gen.next().value);       // 2
console.log(gen.next(true).value);   // 0 — reset!
console.log(gen.next().value);       // 1`,
    output: "1\n2\n0\n1",
    explanation:
      "Calling `counter(1)` returns a generator object without running any code. First `.next()` runs until `yield start++` — yields `1`, increments start to `2`. Second `.next()` resumes, yields `2`. Third `.next(true)` — the value passed to `.next()` becomes the result of the `yield` expression, so `reset` is `true`, start resets to `0`, yields `0`. Fourth `.next()` yields `1` again.",
    pitfall:
      "The value passed to the first `.next()` call is always ignored — there's no `yield` expression to receive it yet. Only values passed to the second and subsequent `.next()` calls are received by `yield` expressions.",
    interviewerExpectation: {
      junior:
        "Knows the `function*` syntax and `yield`. Can write a simple number generator.",
      mid: "Understands pause/resume semantics, two-way communication via `.next(value)`, and that generators are iterators.",
      senior:
        "Discusses generator-based async (Redux-Saga, co library), infinite sequences, `yield*` for delegating to another iterable, and implementing `async/await` with generators.",
    },
    realWorldUse:
      "Redux-Saga uses generators for complex async flows. Infinite scroll pagination. ID generators. State machine implementations.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["generators", "iterators"],
    followUp: ["JS037", "JS038"],
    related: ["JS034", "JS035", "JS037", "JS038"],
  },
  {
    id: "JS037",
    file: "js",
    tier: "midground",
    topic: "Iterators & Generators",
    question: "How can generators implement lazy evaluation?",
    quickAnswer:
      "Generators compute values on demand — each `.next()` produces only one value. An infinite sequence costs nothing until you pull from it. Composable generator pipelines process one item at a time with no intermediate arrays.",
    answer:
      "Because a generator only computes the next value when `.next()` is called, you can represent infinite sequences or expensive computations without doing all the work upfront. A generator that yields Fibonacci numbers doesn't pre-compute an array — it computes each number on demand. This means you can compose generators into a pipeline (`filter`, `map` stages each implemented as generators) and process a million-item sequence without ever holding more than one item in memory. Values are pulled, not pushed.",
    example: `function* naturals() {
  let n = 1;
  while (true) yield n++;
}

function* map(iter, fn) {
  for (const x of iter) yield fn(x);
}

function* filter(iter, pred) {
  for (const x of iter) if (pred(x)) yield x;
}

function* take(iter, n) {
  for (const x of iter) { yield x; if (--n === 0) return; }
}

// First 5 even squares — no arrays allocated
const result = take(
  filter(map(naturals(), x => x * x), x => x % 2 === 0),
  5
);
console.log([...result]); // [4, 16, 36, 64, 100]`,
    output: "[4, 16, 36, 64, 100]",
    explanation:
      "`naturals()` is infinite but produces nothing until pulled. `map` wraps it and transforms lazily. `filter` wraps that and skips lazily. `take` pulls exactly 5 items then returns. The pipeline processes one number at a time — never building an intermediate array of infinite naturals. Memory usage is O(1).",
    pitfall:
      "Trying to spread an infinite generator: `[...naturals()]` hangs forever. Always bound lazy sequences with `take` or a for loop with a break condition.",
    interviewerExpectation: {
      junior: "Doesn't know lazy evaluation or generators.",
      mid: "Understands the concept, can implement a lazy sequence, explains the memory benefit.",
      senior:
        "Implements composable generator pipeline, discusses transducers, compares to Rx.js observables (push vs pull), and Node.js readable stream lazy reading.",
    },
    realWorldUse:
      "Processing large CSV files line by line in Node.js. Paginated API responses where you only consume as many pages as needed. Infinite scroll data sources.",
    estimatedTime: "2 min",
    interviewFrequency: "Low",
    tags: ["generators", "lazy-evaluation"],
    related: ["JS034", "JS036", "JS038"],
  },
  {
    id: "JS038",
    file: "js",
    tier: "bedrock",
    topic: "Iterators & Generators",
    question:
      "What happens when you call `.return()` on a generator mid-iteration?",
    quickAnswer:
      "`.return(value)` forces the generator to the done state immediately, returning `{ value, done: true }`. Any `finally` block in the generator runs before it closes.",
    answer:
      "Calling `.return(value)` on a generator forces it into the completed state immediately, regardless of where it was paused. It returns `{ value, done: true }` where `value` is whatever you passed in. If the generator has a `try...finally` block, the `finally` runs before the generator closes — this is the mechanism that makes generator-based resource cleanup work. Any subsequent `.next()` calls return `{ value: undefined, done: true }`. The generator's internal state is discarded; it can't be resumed.",
    example: `function* withCleanup() {
  try {
    console.log('start');
    yield 1;
    yield 2;
    console.log('never reached');
  } finally {
    console.log('cleanup runs');
  }
}

const gen = withCleanup();
console.log(gen.next());         // start, { value: 1, done: false }
console.log(gen.return('bye'));  // cleanup runs, { value: 'bye', done: true }
console.log(gen.next());         // { value: undefined, done: true }`,
    output:
      "start\n{ value: 1, done: false }\ncleanup runs\n{ value: 'bye', done: true }\n{ value: undefined, done: true }",
    explanation:
      "After the first `.next()`, the generator is paused at `yield 1`. Calling `.return('bye')` force-terminates it. The `finally` block runs (cleanup), then the generator returns `{ value: 'bye', done: true }`. Subsequent `.next()` calls return `{ value: undefined, done: true }` — the generator is permanently done.",
    pitfall:
      "`for...of` calls `.return()` when it breaks early (`break` statement inside the loop). This triggers `finally` in the generator — which is the intended cleanup mechanism. Don't yield non-deterministic side effects after `finally` blocks.",
    interviewerExpectation: {
      junior: "Doesn't know `.return()` exists.",
      mid: "Knows generators have `.next()`, `.return()`, and `.throw()`. Can explain force-close behavior.",
      senior:
        "Explains `finally` as the resource-cleanup mechanism, compares to `using` (explicit resource management proposal), and discusses how `for...of` break triggers `.return()` automatically.",
    },
    realWorldUse:
      "Generator-based resource management (open/close DB connections, file handles). Redux-Saga's task cancellation runs generator `.return()` to clean up effects.",
    estimatedTime: "2 min",
    interviewFrequency: "Low",
    tags: ["generators", "iteration"],
    related: ["JS034", "JS036", "JS037"],
  },

  // ─── ES6+ Features ───────────────────────────────────────────────────────
  {
    id: "JS039",
    file: "js",
    tier: "surface",
    topic: "ES6+ Features",
    question:
      "What does the spread operator do, and how does it differ from rest parameters?",
    quickAnswer:
      "Spread expands an iterable into individual items at a call site or array/object literal. Rest collects multiple arguments into an array at a function definition. Same syntax, opposite directions.",
    answer:
      "Spread (`...arr`) expands an iterable into individual elements in a context that expects multiple items — function arguments, array literals, object literals. Rest (`...params`) is the inverse: it collects multiple individual arguments into an array in a function signature. Same syntax, opposite direction. Spread is at the call site; rest is at the definition site. You can spread any iterable, but rest must be the last parameter in a function signature.",
    example: `// Spread — expand
const a = [1, 2, 3];
const b = [...a, 4, 5];       // [1, 2, 3, 4, 5]
console.log(Math.max(...a));  // 3

// Object spread (shallow merge)
const obj = { x: 1, ...{ y: 2, x: 99 } };
console.log(obj); // { x: 99, y: 2 } — later key wins

// Rest — collect
function sum(...nums) {
  return nums.reduce((acc, n) => acc + n, 0);
}
console.log(sum(1, 2, 3, 4)); // 10`,
    output: "[1, 2, 3, 4, 5]\n3\n{ x: 99, y: 2 }\n10",
    explanation:
      "`...a` in the array literal spreads all elements of `a` into the new array. `...a` in `Math.max(...)` spreads as individual arguments. Object spread is a shallow merge — later properties overwrite earlier ones. `...nums` in the function signature collects all passed arguments into the `nums` array.",
    pitfall:
      "Object spread is a shallow copy — nested objects are still shared references. `const copy = { ...obj }` — `copy.nested === obj.nested` is `true`. Use `structuredClone` for deep copies.",
    interviewerExpectation: {
      junior: "Knows spread copies arrays. Can use rest parameters.",
      mid: "Distinguishes spread vs rest clearly, knows object spread, knows the shallow copy limitation.",
      senior:
        "Discusses spread with non-array iterables, object spread vs `Object.assign` (the latter doesn't copy Symbol keys by default; spread does), and performance implications of spreading large arrays.",
    },
    realWorldUse:
      "React props spreading (`<Component {...props} />`). Immutable state updates (`{ ...state, count: state.count + 1 }`). Merging config objects.",
    estimatedTime: "1 min",
    interviewFrequency: "Very High",
    tags: ["spread", "rest", "es6"],
    related: ["JS040", "JS042", "JS046", "JS053"],
  },
  {
    id: "JS040",
    file: "js",
    tier: "surface",
    topic: "ES6+ Features",
    question: "What are template literals and tagged templates?",
    quickAnswer:
      "Template literals use backticks with `${expr}` interpolation. Tagged templates call a function with the string parts and values — the function controls the output.",
    answer:
      "Template literals use backticks and `${expression}` interpolation — they support multi-line strings and embedded expressions without concatenation. A tagged template is a function call where the template literal is the argument: `` tag`Hello ${name}` `` calls `tag(strings, ...values)` where `strings` is an array of the static string parts and `values` are the interpolated expressions. The tag function controls the output completely — it can sanitize HTML, build SQL queries safely, or format styled components. This is how libraries like `styled-components` and `gql` work.",
    example: `// Basic template literal
const name = 'Alice';
console.log(\`Hello, \${name}!\`); // Hello, Alice!

// Tagged template
function highlight(strings, ...values) {
  return strings.reduce((result, str, i) =>
    result + str + (values[i] !== undefined ? \`<b>\${values[i]}</b>\` : ''),
    ''
  );
}

const score = 95;
const msg = highlight\`Your score is \${score} out of \${100}\`;
console.log(msg);
// Your score is <b>95</b> out of <b>100</b>`,
    output: "Hello, Alice!\nYour score is <b>95</b> out of <b>100</b>",
    explanation:
      "The tag function receives `strings` = `['Your score is ', ' out of ', '']` and `values` = `[95, 100]`. It zips them together, wrapping each value in `<b>` tags. The tag has full control — it could also escape HTML to prevent XSS, or return something other than a string entirely.",
    pitfall:
      "Thinking tagged templates are just 'fancy string concatenation'. The tag function can return anything — a DOM node, a compiled CSS object, an AST. `gql` from Apollo returns a GraphQL document object, not a string.",
    interviewerExpectation: {
      junior: "Can use template literals. May not know tagged templates exist.",
      mid: "Explains tagged templates, knows `strings` and `values` parameters, can implement a simple tag.",
      senior:
        "Implements a SQL-safe tag (parameterized queries), explains `String.raw`, and knows why `styled-components` uses this pattern for CSS-in-JS.",
    },
    realWorldUse:
      "`styled-components`: `` styled.div`color: ${color}` ``. GraphQL: `` gql`query { user { name } }` ``. i18n: `` t`Hello ${name}` `` with locale-aware formatting.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["template-literals", "es6"],
    related: ["JS039", "JS041"],
  },
  {
    id: "JS041",
    file: "js",
    tier: "surface",
    topic: "ES6+ Features",
    question:
      "What is optional chaining, and what exactly does it short-circuit on?",
    quickAnswer:
      "Optional chaining (`?.`) returns `undefined` if the left side is `null` or `undefined`, instead of throwing a TypeError. It short-circuits only on `null`/`undefined`, not other falsy values.",
    answer:
      "Optional chaining (`?.`) short-circuits and returns `undefined` if the left-hand side is `null` or `undefined`, instead of throwing a `TypeError`. `obj?.foo?.bar` returns `undefined` if `obj` is nullish or if `obj.foo` is nullish, without evaluating anything to the right of the failing `?.`. Importantly, it only catches `null` and `undefined` — not other falsy values like `0` or `''`. Works with property access, method calls (`obj?.method()`), and bracket notation (`obj?.[key]`).",
    example: `const user = {
  profile: {
    getName: () => 'Alice',
  }
};

console.log(user?.profile?.getName());  // 'Alice'
console.log(user?.address?.city);       // undefined (no error)
console.log(user?.address?.city ?? 'Unknown'); // 'Unknown'

// Short-circuits on null/undefined only
const obj = { count: 0 };
console.log(obj?.count);         // 0  — 0 is NOT nullish
console.log(obj?.missing?.deep); // undefined`,
    output: "Alice\nundefined\nUnknown\n0\nundefined",
    explanation:
      "`user?.address` — `user` is not null/undefined, so it evaluates `user.address` which is `undefined`. Then `?.city` — left side is `undefined`, so short-circuits to `undefined`. `obj?.count` — `obj` is not nullish, so evaluates to `obj.count` which is `0`. `0` is falsy but not nullish — optional chaining continues.",
    pitfall:
      "Confusing `?.` with `||`. `obj?.count || 'default'` will return `'default'` even when `count` is `0` (falsy). Use `?? 'default'` instead to only fall back on null/undefined.",
    interviewerExpectation: {
      junior:
        "Can use `?.` for basic property access. Knows it prevents TypeError.",
      mid: "Explains null/undefined-only short-circuit, distinguishes from `||`, uses `?.()` for method calls and `?.[key]` for dynamic keys.",
      senior:
        "Discusses performance (excessive `?.` chains suggest bad data modeling), TypeScript narrowing with `?.`, and edge cases with arrays (`arr?.[0]`).",
    },
    realWorldUse:
      "Accessing deeply nested API response data. Optional callbacks (`options?.onSuccess?.(result)`). React props that may or may not be provided.",
    estimatedTime: "30 sec",
    interviewFrequency: "High",
    tags: ["optional-chaining", "es6"],
    related: ["JS047", "JS042"],
  },
  {
    id: "JS042",
    file: "js",
    tier: "midground",
    topic: "ES6+ Features",
    question: "How does `Object.freeze` differ from `const`?",
    quickAnswer:
      "`const` prevents reassigning the variable binding. `Object.freeze` prevents modifying the object's properties. Neither is deep — nested objects are still mutable.",
    answer:
      "`const` prevents reassignment of the variable binding — you can't point the variable at a different object. But the object itself is still mutable; you can freely add, delete, or modify properties. `Object.freeze` makes the object's properties immutable — you can't add, delete, or change them — but the variable holding the reference can still be reassigned (if declared with `let`). Neither is deeply recursive: freezing an object doesn't freeze nested objects, and `const` doesn't constrain the values stored inside an object.",
    example: `const obj = { x: 1, nested: { y: 2 } };
obj.x = 99;          // allowed — const only prevents reassignment
// obj = {};         // TypeError — can't reassign binding
console.log(obj.x);  // 99

Object.freeze(obj);
obj.x = 0;           // silently fails (or TypeError in strict mode)
obj.z = 3;           // silently fails
console.log(obj.x);  // 99 — unchanged

// Shallow freeze — nested is still mutable!
obj.nested.y = 999;
console.log(obj.nested.y); // 999 — NOT frozen`,
    output: "99\n99\n999",
    explanation:
      "`const` is about the binding (the variable), not the value. `Object.freeze` is about the value (the object's shape). Freeze is shallow — it only freezes own enumerable properties, not nested objects. For deep freezing, you need a recursive utility.",
    pitfall:
      "Assuming `Object.freeze` makes an object completely immutable. Nested objects are unaffected. In non-strict mode, mutations silently fail instead of throwing — which can mask bugs.",
    interviewerExpectation: {
      junior: "Knows `const` prevents reassignment. May not know freeze.",
      mid: "Distinguishes const vs freeze clearly. Knows freeze is shallow.",
      senior:
        "Discusses deep freeze implementation, `Object.seal` (allows mutation but not addition/deletion), `Object.isFrozen`, and how TypeScript `as const` is a compile-time equivalent.",
    },
    realWorldUse:
      "Redux reducers: `Object.freeze(initialState)` in development to catch accidental mutation. Configuration objects that shouldn't be modified. Immutable data patterns without a library.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["object-freeze", "const"],
    related: ["JS039", "JS043", "JS053"],
  },
  {
    id: "JS043",
    file: "js",
    tier: "midground",
    topic: "ES6+ Features",
    question:
      "What is the difference between `Map` and a plain object for key-value storage?",
    quickAnswer:
      "`Map` allows any key type, preserves insertion order, has a `.size` property, and performs better for frequent add/delete. Plain objects coerce keys to strings, have prototype noise, and are better for static config and JSON.",
    answer:
      "A `Map` can use any value as a key — objects, functions, primitives — while plain objects coerce all keys to strings (or Symbols). `Map` preserves insertion order for iteration; plain objects do too for string keys in modern engines, but the spec only guaranteed this for integer keys first. `Map` has a `.size` property; objects require `Object.keys(obj).length`. For frequent add/remove operations, `Map` performs better. Plain objects are better when you need JSON serialization or when keys are known strings at write time.",
    example: `const map = new Map();
const keyObj = { id: 1 };
map.set(keyObj, 'value');
map.set(42, 'number key');
console.log(map.get(keyObj)); // 'value'
console.log(map.size);        // 2

// Plain object — keys coerced to string
const obj = {};
obj[keyObj] = 'value';
console.log(Object.keys(obj)); // ['[object Object]'] — coerced!

// Map iterates in insertion order
for (const [k, v] of map) console.log(k, '->', v);`,
    output:
      "value\n2\n['[object Object]']\n{ id: 1 } -> value\n42 -> number key",
    explanation:
      "`map.get(keyObj)` works because `Map` uses reference equality for object keys. The plain object coerces `keyObj` to its string representation `'[object Object]'`, losing the reference. `Map` iterates in insertion order. The object's key became a string — information lost.",
    pitfall:
      "Using an object as a Map for dynamic keys that happen to be strings. Works fine, but you inherit prototype properties (`constructor`, `toString`, etc.) as potential key collisions unless you use `Object.create(null)`.",
    interviewerExpectation: {
      junior: "Knows Map exists and uses `.set`/`.get`.",
      mid: "Explains key-type difference, size property, iteration order, performance. Knows when to choose each.",
      senior:
        "Discusses prototype pollution safety with objects, WeakMap for object keys with GC, Map serialization limitations (no native JSON support), and Map vs object in hot paths.",
    },
    realWorldUse:
      "Caching results keyed on request objects. Frequency counters where keys are arbitrary values. Graph adjacency lists. Any case where keys aren't known at write time.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["map", "objects"],
    related: ["JS033", "JS042", "JS044"],
  },
  {
    id: "JS044",
    file: "js",
    tier: "midground",
    topic: "ES6+ Features",
    question: "What is a Proxy and what can you intercept with it?",
    quickAnswer:
      "A `Proxy` wraps an object and lets you intercept fundamental operations (get, set, has, delete, apply, construct) via handler traps. Used for reactivity, validation, and API mocking.",
    answer:
      "A `Proxy` wraps an object and lets you intercept fundamental operations via handler traps: `get`, `set`, `has` (`in` operator), `deleteProperty`, `apply` (for functions), `construct` (`new`), and more. When code interacts with the proxy, the trap fires before the operation reaches the target. This enables observable objects, validation on property set, default values on missing properties, and API mocking. Vue 3's reactivity system is built on `Proxy` — each `get` trap registers a dependency, each `set` trap triggers updates.",
    example: `const handler = {
  get(target, key) {
    console.log(\`Reading: \${String(key)}\`);
    return key in target ? target[key] : \`Property "\${String(key)}" not found\`;
  },
  set(target, key, value) {
    if (typeof value !== 'number') throw new TypeError('Only numbers allowed');
    target[key] = value;
    return true; // required — indicates success
  }
};

const proxy = new Proxy({}, handler);
proxy.x = 42;
console.log(proxy.x);       // Reading: x  →  42
console.log(proxy.missing); // Reading: missing  →  'Property "missing" not found'
// proxy.y = 'hello';       // TypeError: Only numbers allowed`,
    output: 'Reading: x\n42\nReading: missing\nProperty "missing" not found',
    explanation:
      "Every property read triggers the `get` trap. For properties on the target, it returns the value. For missing properties, it returns a default message instead of `undefined`. The `set` trap validates the value type — if not a number, throws. Returning `true` from a `set` trap confirms the set succeeded; returning `false` (or not returning) throws a TypeError in strict mode.",
    pitfall:
      "Forgetting to `return true` from a `set` trap. Without it, every assignment silently throws `TypeError: 'set' on proxy: trap returned falsish` in strict mode.",
    interviewerExpectation: {
      junior: "Has heard of Proxy but can't implement one.",
      mid: "Can implement a validating or logging proxy. Knows the main traps.",
      senior:
        "Implements Vue-like reactivity tracking, discusses Reflect (using `Reflect.get(target, key, receiver)` in traps for correct prototype behavior), and the performance cost of proxies in hot paths.",
    },
    realWorldUse:
      "Vue 3 reactivity. Form validation libraries. API mocking in tests. Negative array indices (`arr[-1]`). Defensive coding: warn when accessing deprecated properties.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["proxy", "metaprogramming"],
    related: ["JS043", "JS045"],
  },
  {
    id: "JS045",
    file: "js",
    tier: "bedrock",
    topic: "ES6+ Features",
    question:
      "How does `Symbol` prevent property name collision, and when does `Symbol.for` break that guarantee?",
    quickAnswer:
      "Every `Symbol()` is globally unique — impossible to accidentally duplicate. `Symbol.for('key')` uses a global registry, so the same string returns the same Symbol across all code — breaking uniqueness.",
    answer:
      "Every `Symbol()` call creates a globally unique value — even `Symbol('foo') !== Symbol('foo')`. So using a Symbol as a property key means no other code can accidentally overwrite it by using the same string name. `Symbol.for('key')` breaks this: it uses a global registry, so `Symbol.for('foo') === Symbol.for('foo')` — same string key returns the same Symbol across any code, including across realms (iframes, workers). That shared-registry behavior is intentional for well-known cross-library protocols, but it means any code that knows the string can access or overwrite the property, defeating the collision-prevention purpose.",
    example: `const s1 = Symbol('id');
const s2 = Symbol('id');
console.log(s1 === s2); // false — unique every time

const obj = {};
obj[s1] = 'private';
obj[s2] = 'also private';
console.log(Object.keys(obj));      // [] — Symbols not enumerated
console.log(Object.getOwnPropertySymbols(obj)); // [Symbol(id), Symbol(id)]

// Symbol.for — shared registry (breaks uniqueness guarantee)
const a = Symbol.for('shared');
const b = Symbol.for('shared');
console.log(a === b); // true`,
    output: "false\n[]\n[Symbol(id), Symbol(id)]\ntrue",
    explanation:
      "`Symbol()` with the same description still creates distinct Symbols. Using Symbols as keys hides them from `Object.keys`, `JSON.stringify`, and `for...in` — they're only accessible via `Object.getOwnPropertySymbols` or `Reflect.ownKeys`. `Symbol.for` looks up and returns the same Symbol from a global registry for a given string — two separate modules using `Symbol.for('myLib.data')` get the same Symbol intentionally.",
    pitfall:
      "Assuming Symbol properties are truly private. `Object.getOwnPropertySymbols` reveals them. Symbols are 'hard to guess, not secret' — useful for naming collisions, not security.",
    interviewerExpectation: {
      junior: "Knows Symbols are unique. May not know `Symbol.for`.",
      mid: "Explains uniqueness, non-enumerability, `Symbol.for` vs `Symbol()`, and the well-known symbols (`Symbol.iterator`, `Symbol.toPrimitive`).",
      senior:
        "Discusses realm-crossing via `Symbol.for` (shared across iframes), `Symbol.keyFor` to look up registry symbols, and how well-known symbols extend built-in behavior.",
    },
    realWorldUse:
      "Library internal property keys that shouldn't conflict with user code. `Symbol.iterator` for custom iterables. React's `$$typeof` Symbol to prevent XSS via crafted objects.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["symbols", "es6"],
    related: ["JS035", "JS043", "JS044"],
  },
  {
    id: "JS046",
    file: "js",
    tier: "bedrock",
    topic: "ES6+ Features",
    question:
      "What does `structuredClone` do that `JSON.parse(JSON.stringify(obj))` doesn't?",
    quickAnswer:
      "`structuredClone` handles `Date`, `Map`, `Set`, `ArrayBuffer`, circular references, and `undefined` — all of which JSON silently drops or corrupts.",
    answer:
      "`structuredClone` performs a deep clone using the structured clone algorithm, which handles: `Date` objects (copied as dates, not strings), `RegExp`, `Map`, `Set`, `ArrayBuffer`, typed arrays, `Blob`, circular references (no infinite loop — it tracks visited objects), and `undefined` values in arrays. `JSON.parse(JSON.stringify())` silently loses: functions (dropped), `undefined` (dropped or converted to `null`), `Date` objects (converted to strings), `Map`/`Set`/`RegExp` (mangled), and circular references (throws). The one thing `structuredClone` can't clone is functions — same as JSON, but at least it throws explicitly.",
    example: `// JSON fails on these:
const original = {
  date: new Date('2024-01-01'),
  map: new Map([[1, 'one']]),
  undef: undefined,
  arr: [1, undefined, 3],
};

const jsonClone = JSON.parse(JSON.stringify(original));
console.log(jsonClone.date instanceof Date); // false — it's a string now
console.log(jsonClone.map);                  // {} — Map destroyed
console.log(jsonClone.undef);                // undefined (key dropped)
console.log(jsonClone.arr);                  // [1, null, 3] — undefined → null

const sc = structuredClone(original);
console.log(sc.date instanceof Date);        // true
console.log(sc.map instanceof Map);          // true
console.log('undef' in sc);                  // true`,
    output: "false\n{}\nundefined\n[1, null, 3]\ntrue\ntrue\ntrue",
    explanation:
      "JSON has no concept of `Date`, `Map`, `Set`, or `undefined` — they get silently mangled or dropped. `structuredClone` uses the structured clone algorithm (the same one used for `postMessage`) which natively understands these types and preserves them in the clone.",
    pitfall:
      "Using JSON clone for objects containing Dates (a very common bug). The Date survives as a string, and comparisons like `date > someDateObj` still work due to coercion — masking the bug until you call a Date method.",
    interviewerExpectation: {
      junior: "Knows the JSON trick. May not know structuredClone exists.",
      mid: "Lists JSON's failure cases. Knows `structuredClone` as the modern fix. Knows neither clones functions.",
      senior:
        "Discusses the structured clone algorithm spec, what types are transferable vs cloneable, `postMessage` connection, and when to use `immer` or manual clone for functions.",
    },
    realWorldUse:
      "Deep copying Redux state for undo history. Cloning API response objects before mutation. Web Worker message passing (which uses the same algorithm). Test fixture generation.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["structured-clone", "deep-copy"],
    related: ["JS039", "JS042", "JS053"],
  },
  {
    id: "JS047",
    file: "js",
    tier: "bedrock",
    topic: "ES6+ Features",
    question:
      "How does nullish coalescing (`??`) differ from `||`, and when does the difference matter?",
    quickAnswer:
      "`||` falls back on any falsy value (including `0`, `''`, `false`). `??` falls back only on `null` or `undefined`. Use `??` when `0` and `''` are valid values.",
    answer:
      "`||` returns the right side when the left side is any falsy value: `false`, `0`, `''`, `null`, `undefined`, `NaN`. `??` returns the right side only when the left is `null` or `undefined`. The difference matters when `0`, `''`, or `false` are legitimate values you want to keep. For example, `count || 5` returns `5` when `count` is `0` — probably wrong. `count ?? 5` returns `0` — correct. Use `??` for \"provide a default when the value is absent\"; use `||` only when all falsy values should fall through to the default.",
    example: `const count = 0;
const name = '';
const flag = false;

// || treats 0, '', false as absent
console.log(count || 10);  // 10 — wrong if 0 is valid
console.log(name || 'anon'); // 'anon' — wrong if '' is valid
console.log(flag || true); // true — wrong

// ?? treats only null/undefined as absent
console.log(count ?? 10);  // 0  — correct
console.log(name ?? 'anon'); // '' — correct
console.log(flag ?? true); // false — correct

const config = { timeout: 0, retries: null };
console.log(config.timeout ?? 3000); // 0  — respect explicit 0
console.log(config.retries ?? 3);    // 3  — null means "use default"`,
    output: "10\nanon\ntrue\n0\n\nfalse\n0\n3",
    explanation:
      "`||` uses the abstract ToBoolean operation — `0`, `''`, and `false` are all falsy so they trigger the fallback. `??` is explicitly a nullish check — only `null` and `undefined` trigger the fallback. `config.timeout` is `0` (explicitly set), so `?? 3000` correctly returns `0`. `config.retries` is `null` (absent), so `?? 3` correctly returns `3`.",
    pitfall:
      "Using `||` for default values in config objects where `0` or `false` are meaningful settings. This is an extremely common bug in React props: `<Component delay={delay || 1000} />` — `delay={0}` is treated as missing.",
    interviewerExpectation: {
      junior:
        "Knows `??` and `||` both provide defaults. May not know the distinction.",
      mid: "Explains the falsy vs nullish difference, identifies the `0`/`''` bug, uses `??` correctly.",
      senior:
        "Discusses `??=` (nullish assignment), `||=`, `&&=` logical assignment operators, and how TypeScript narrowing interacts with `??`.",
    },
    realWorldUse:
      "React component prop defaults. API response field defaults where `0` and `false` are valid. Configuration merging where explicit `false` should override defaults.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["nullish-coalescing", "operators"],
    related: ["JS024", "JS041"],
  },

  // ─── Additional Topics ────────────────────────────────────────────────────
  {
    id: "JS048",
    file: "js",
    tier: "surface",
    topic: "Execution Context & Call Stack",
    question: "What is an execution context and what does it contain?",
    quickAnswer:
      "An execution context is the environment in which JavaScript code runs. It contains a variable environment (bindings), a reference to the outer lexical environment, and the value of `this`.",
    answer:
      "Every time JavaScript executes code, it creates an execution context. There are three types: Global (one per program), Function (created per function call), and Eval. Each context contains: a Variable Environment (where `var` declarations and function declarations live), a Lexical Environment (where `let`/`const` bindings live), a reference to the outer environment (enabling scope chain lookup), and the value of `this`. Contexts are stacked — the call stack — with the global context at the bottom. When a function is called, a new context is pushed; when it returns, it's popped.",
    example: `// Three execution contexts created:
// 1. Global EC: x = 10, greet function
// 2. greet EC: name = 'Alice', this = global/undefined
// 3. format EC: str = 'Alice', this = global/undefined

let x = 10;

function greet(name) {
  function format(str) {
    return \`Hello, \${str}!\`;
  }
  return format(name);
}

console.log(greet('Alice')); // 'Hello, Alice!'
// Stack: [Global] → [greet] → [format] → pop format → pop greet`,
    output: "Hello, Alice!",
    explanation:
      "Each function call pushes a new execution context. `greet` has its own context with `name = 'Alice'`. Inside `greet`, `format` creates another context. When `format` returns, its context is popped. When `greet` returns, its context is popped. The global context persists until the script ends.",
    pitfall:
      "Confusing execution context with scope. Scope is about variable lookup rules. Execution context is the runtime structure that implements those rules. They're related but not the same thing.",
    interviewerExpectation: {
      junior:
        "Knows functions have their own scope. May not know the term 'execution context'.",
      mid: "Can describe the three components (VE, LE, this), explain the context stack, and relate it to how closures work.",
      senior:
        "Explains the creation phase vs execution phase of a context, hoisting as a creation-phase phenomenon, and how the Lexical Environment chain is the mechanism behind closures.",
    },
    realWorldUse:
      "Understanding hoisting, closure bugs, `this` binding issues, and stack overflow errors — all require understanding execution contexts.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["execution-context", "scope", "call-stack"],
    related: ["JS001", "JS006", "JS049", "JS008"],
  },
  {
    id: "JS049",
    file: "js",
    tier: "surface",
    topic: "Execution Context & Call Stack",
    question: "What is hoisting, and what actually gets hoisted?",
    quickAnswer:
      "Hoisting moves declarations to the top of their scope during the creation phase. `var` is hoisted and initialized to `undefined`. Function declarations are fully hoisted. `let`/`const` are hoisted but stay uninitialized (TDZ).",
    answer:
      "Hoisting is the behavior where variable and function declarations are processed before any code runs, as part of the execution context creation phase. `var` declarations are hoisted to the top of their function scope and initialized to `undefined`. Function declarations are fully hoisted — both the declaration and the body — so you can call them before they appear in the source. `let` and `const` are hoisted to the top of their block but left uninitialized (temporal dead zone). Function expressions are not hoisted — only the variable declaration is.",
    example: `// var hoisting
console.log(x); // undefined — not ReferenceError
var x = 5;

// Function declaration — fully hoisted
console.log(add(2, 3)); // 5 — works before the declaration
function add(a, b) { return a + b; }

// Function expression — NOT hoisted
try {
  console.log(mul(2, 3)); // TypeError: mul is not a function
} catch(e) { console.log(e.message); }
var mul = function(a, b) { return a * b; };

// let/const — TDZ
try {
  console.log(y); // ReferenceError
} catch(e) { console.log(e.message); }
let y = 10;`,
    output:
      "undefined\n5\nmul is not a function\nCannot access 'y' before initialization",
    explanation:
      "During context creation, `var x` is registered as `undefined`. `function add` is fully hoisted — body and all. `var mul` is hoisted as `undefined` — so calling it throws TypeError (calling undefined as a function), not ReferenceError. `let y` is in TDZ — throws ReferenceError. The key pattern: declaration is hoisted, initialization is not (except for function declarations).",
    pitfall:
      "Thinking `var` hoisting means the code physically moves. The code doesn't move — the binding is created early. Also: function declarations inside blocks have inconsistent hoisting behavior across strict/non-strict mode.",
    interviewerExpectation: {
      junior:
        "Knows `var` is hoisted to `undefined`. Knows function declarations are hoisted.",
      mid: "Explains the creation-phase mechanism, distinguishes declaration vs initialization hoisting, identifies function expression behavior.",
      senior:
        "Discusses `var` in blocks (function-scoped, not block-scoped), block-level function declarations in sloppy mode (non-standard behavior), and how TypeScript handles hoisting analysis.",
    },
    realWorldUse:
      "Why you can call utility functions defined later in a file (function declarations). Why `var` in loops causes bugs. Why React class methods work even before they appear in the source.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["hoisting", "let-vs-var", "scope"],
    related: ["JS006", "JS003", "JS048", "JS051"],
  },
  {
    id: "JS050",
    file: "js",
    tier: "midground",
    topic: "Prototypes & this",
    question: "What is the difference between `call`, `apply`, and `bind`?",
    quickAnswer:
      "All three set `this` explicitly. `call` passes args individually. `apply` passes args as an array. `bind` returns a new function with `this` permanently fixed.",
    answer:
      "`call(thisArg, arg1, arg2)` invokes the function immediately with `this` set to `thisArg` and arguments passed individually. `apply(thisArg, [arg1, arg2])` does the same but takes arguments as an array. `bind(thisArg, arg1)` returns a new function with `this` permanently bound to `thisArg` — calling it later won't rebind `this`. `bind` also supports partial application: pre-filling some arguments. None of these work on arrow functions — arrows have no own `this` to rebind.",
    example: `function greet(greeting, punctuation) {
  return \`\${greeting}, \${this.name}\${punctuation}\`;
}

const user = { name: 'Alice' };

console.log(greet.call(user, 'Hello', '!'));   // Hello, Alice!
console.log(greet.apply(user, ['Hi', '?']));   // Hi, Alice?

const boundGreet = greet.bind(user, 'Hey');
console.log(boundGreet('.')); // Hey, Alice.  — 'Hey' pre-filled

// bind: this cannot be overridden later
const obj2 = { name: 'Bob' };
console.log(boundGreet.call(obj2, '!')); // Hey, Alice! — still Alice`,
    output: "Hello, Alice!\nHi, Alice?\nHey, Alice.\nHey, Alice!",
    explanation:
      "`call` and `apply` invoke immediately — they differ only in how args are passed. `bind` returns a new function — useful for callbacks. Bound functions ignore subsequent `call`/`apply` rebinds — the original binding wins. Pre-filled args from `bind` are prepended to any args passed at call time.",
    pitfall:
      "Using `apply` to spread an array as arguments — now unnecessary since `fn.call(ctx, ...arr)` works with spread. Also: `bind` creates a new function object on every call — avoid calling it inside render or tight loops.",
    interviewerExpectation: {
      junior: "Knows all three set `this`. Can use `call` and `apply`.",
      mid: "Explains the invoke-now vs return-function distinction, knows partial application with `bind`, knows arrow functions ignore rebinding.",
      senior:
        "Implements `Function.prototype.bind` manually, discusses `new` overriding `bind` (`new boundFn()` ignores the bound `this`), and knows `Reflect.apply` as the modern spec-level equivalent.",
    },
    realWorldUse:
      "`bind` in React class components (`this.handler = this.handler.bind(this)` in constructor). `apply` for variadic functions pre-spread-operator. `call` for borrowing methods from one prototype to another.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["this", "call-apply-bind"],
    related: ["JS008", "JS010", "JS012", "JS058"],
  },
  {
    id: "JS051",
    file: "js",
    tier: "surface",
    topic: "Closures & Scope",
    question:
      "What is the difference between a function declaration and a function expression?",
    quickAnswer:
      "Declarations are fully hoisted — callable before they appear in code. Expressions are only hoisted as `undefined` (if `var`) and aren't callable until the assignment runs.",
    answer:
      "A function declaration (`function foo() {}`) is hoisted entirely — the name and body are available from the start of the scope. A function expression (`const foo = function() {}` or `const foo = () => {}`) is not hoisted — only the variable binding is created early (as `undefined` for `var`), and the function is assigned only when that line executes. Declarations create a named function in the enclosing scope; expressions can be anonymous or named. Arrow functions are always expressions.",
    example: `// Declaration — hoisted, callable anywhere in scope
console.log(declared()); // 'declared'
function declared() { return 'declared'; }

// Expression (var) — var hoisted as undefined
try {
  console.log(expressed()); // TypeError
} catch(e) { console.log(e.message); }
var expressed = function() { return 'expressed'; };

// Expression (const) — TDZ
// console.log(arrow()); // ReferenceError
const arrow = () => 'arrow';
console.log(arrow()); // 'arrow'`,
    output: "declared\nexpressed is not a function\narrow",
    explanation:
      "`declared` is fully hoisted — works before its line. `expressed` is `var`-hoisted as `undefined` — calling `undefined()` throws TypeError. `arrow` is in TDZ until its line — calling before would throw ReferenceError. After assignment, `arrow()` works fine.",
    pitfall:
      "Named function expressions — `const foo = function bar() {}` — `bar` is only in scope inside the function body (for recursion). Outside, only `foo` exists. This surprises candidates who think `bar` is accessible in the outer scope.",
    interviewerExpectation: {
      junior: "Knows both create functions. May not know hoisting difference.",
      mid: "Explains hoisting difference clearly. Knows arrow functions are expressions. Can distinguish use cases.",
      senior:
        "Discusses named function expressions for stack traces and recursion, block-scoped function declarations in strict mode, and how bundlers handle declarations vs expressions for tree-shaking.",
    },
    realWorldUse:
      "Utility functions as declarations for readability (callable anywhere in file). Callbacks, handlers, and components as expressions (assigned on creation). Arrow functions for methods that need lexical `this`.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["functions", "hoisting", "scope"],
    related: ["JS049", "JS008", "JS004"],
  },
  {
    id: "JS052",
    file: "js",
    tier: "midground",
    topic: "Prototypes & this",
    question:
      "What are the four `this` binding rules and what is their precedence?",
    quickAnswer:
      "1. `new` binding (highest). 2. Explicit binding (`call`/`apply`/`bind`). 3. Implicit binding (method call: `obj.fn()`). 4. Default binding (plain call: `fn()`). Arrow functions ignore all four — they use lexical `this`.",
    answer:
      "JavaScript determines `this` by four rules in order of precedence: **new binding** — when called with `new`, `this` is the newly created object. **Explicit binding** — `call`, `apply`, or `bind` explicitly set `this`. **Implicit binding** — when called as a method (`obj.fn()`), `this` is the object to the left of the dot. **Default binding** — plain function call, `this` is `undefined` in strict mode or the global object in sloppy mode. Arrow functions are exempt from all four — they inherit `this` lexically.",
    example: `function show() { console.log(this?.label ?? 'default'); }

// 1. Default binding
show();                          // 'default' (undefined in strict → fallback)

// 2. Implicit binding
const obj = { label: 'obj', show };
obj.show();                      // 'obj'

// 3. Explicit binding
show.call({ label: 'explicit' }); // 'explicit'

// 4. new binding
function Foo() { this.label = 'new'; }
const f = new Foo();
console.log(f.label);            // 'new'

// Arrow — lexical this
const outer = { label: 'outer' };
outer.fn = function() {
  const arrow = () => this.label;
  return arrow();
};
console.log(outer.fn());         // 'outer'`,
    output: "default\nobj\nexplicit\nnew\nouter",
    explanation:
      "`new` wins over everything — it creates a fresh object and ignores bound `this`. Explicit (`call`/`bind`) beats implicit (method call). Implicit beats default (plain call). Arrows bypass the whole system — they closed over `this` at definition time.",
    pitfall:
      "Implicit binding loss: `const fn = obj.method; fn()` — extracting the method loses the implicit binding, falls back to default (`undefined` in strict). This is the most common `this` bug in React class components.",
    interviewerExpectation: {
      junior:
        "Knows `this` depends on how a function is called. Can describe implicit binding.",
      mid: "Lists all four rules in order. Can predict `this` in mixed examples. Knows binding loss.",
      senior:
        "Explains `new` overriding `bind`, implements `bind` manually, discusses `Reflect.construct` for `new`-binding with alternate prototypes, and knows the `globalThis` standardization.",
    },
    realWorldUse:
      "React event handlers losing `this` (class components). jQuery `.on()` callbacks where `this` is the DOM element. Method extraction patterns in middleware.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["this", "binding-rules"],
    related: ["JS008", "JS050", "JS010"],
  },
  {
    id: "JS053",
    file: "js",
    tier: "midground",
    topic: "ES6+ Features",
    question:
      "What is the difference between pass by value and pass by reference in JavaScript?",
    quickAnswer:
      "Primitives are passed by value — the function gets a copy. Objects are passed by reference — the function gets the same reference, so mutations to the object are visible outside the function.",
    answer:
      "JavaScript is always 'pass by value' — but for objects, the value being passed is a reference (a pointer to the object). Primitives (`number`, `string`, `boolean`, `null`, `undefined`, `Symbol`, `BigInt`) are copied — mutating the local copy inside the function has no effect outside. Objects and arrays pass the reference by value — the function receives a copy of the reference pointing to the same object. Mutating properties of that object affects the original, but reassigning the parameter (pointing it at a new object) does not.",
    example: `// Primitive — pass by value
function doubleNum(n) {
  n = n * 2;
  return n;
}
let x = 5;
doubleNum(x);
console.log(x); // 5 — unchanged

// Object — pass by reference (reference passed by value)
function addField(obj) {
  obj.added = true;  // mutates the original object
  obj = {};          // reassigns local param — original unaffected
}
const data = { name: 'test' };
addField(data);
console.log(data.added); // true — mutation visible
console.log(data.name);  // 'test' — still intact`,
    output: "5\ntrue\ntest",
    explanation:
      "`doubleNum` gets a copy of `5` — local `n` changes don't affect `x`. `addField` gets a copy of the reference to `data`. Mutating `obj.added` affects the object both the original and the copy point to. But `obj = {}` only changes the local copy of the reference — the original `data` variable still points to the old object.",
    pitfall:
      "Saying JavaScript passes objects 'by reference'. The reference is passed by value — reassigning the parameter doesn't affect the caller. The distinction matters: you can mutate, but you can't replace.",
    interviewerExpectation: {
      junior: "Knows primitives are copied, objects are shared.",
      mid: "Explains the 'reference passed by value' nuance. Can demonstrate the reassignment-doesn't-affect-caller case.",
      senior:
        "Uses correct terminology, explains why JS doesn't have true pass-by-reference (unlike C++ references), discusses immutability patterns and when to clone objects before passing.",
    },
    realWorldUse:
      "Redux's requirement for new object references (not mutations) for change detection. React state: mutating state objects directly doesn't trigger re-renders. API handlers that shouldn't mutate the request object.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["primitives", "objects", "references"],
    related: ["JS039", "JS046", "JS042"],
  },
  {
    id: "JS054",
    file: "js",
    tier: "midground",
    topic: "ES6+ Features",
    question: "What is the difference between a shallow copy and a deep copy?",
    quickAnswer:
      "Shallow copy duplicates the top-level structure — nested objects are still shared references. Deep copy duplicates everything recursively — no shared references. Use `structuredClone` for deep copies.",
    answer:
      "A shallow copy creates a new object with the same top-level property values. If those values are primitives, they're truly copied. If they're objects, the copy holds the same reference as the original — mutations to nested objects affect both. A deep copy recursively duplicates every nested object, resulting in a fully independent clone. Methods: shallow — `Object.assign({}, obj)`, spread `{ ...obj }`, `Array.slice()`. Deep — `structuredClone(obj)`, `JSON.parse(JSON.stringify(obj))` (with limitations), or libraries like lodash `cloneDeep`.",
    example: `const original = {
  name: 'Alice',
  address: { city: 'NYC' },
  tags: ['dev', 'js'],
};

// Shallow copy
const shallow = { ...original };
shallow.name = 'Bob';          // primitive — original unaffected
shallow.address.city = 'LA';   // object ref — original AFFECTED
shallow.tags.push('ts');       // array ref — original AFFECTED

console.log(original.name);         // 'Alice'  — safe
console.log(original.address.city); // 'LA'  — mutated!
console.log(original.tags);         // ['dev','js','ts'] — mutated!

// Deep copy
const deep = structuredClone(original);
deep.address.city = 'SF';
console.log(original.address.city); // 'LA' — unaffected`,
    output: "Alice\nLA\n['dev', 'js', 'ts']\nLA",
    explanation:
      "`{ ...original }` copies the top level: `name` is a string (copied), `address` and `tags` are object/array references (the same references are copied — shared). Mutating `shallow.address.city` mutates the shared object. `structuredClone` creates a fully independent copy — mutating the deep clone's nested objects doesn't affect the original.",
    pitfall:
      "Using `JSON.parse(JSON.stringify(...))` as the 'safe' deep copy without knowing its failure cases (Dates, Maps, Sets, `undefined`, circular references). `structuredClone` is the correct modern answer.",
    interviewerExpectation: {
      junior:
        "Knows spread does a shallow copy. May not know deep copy options.",
      mid: "Explains the shared-reference mechanism, names the failure cases for JSON deep copy, uses `structuredClone`.",
      senior:
        "Discusses performance trade-offs (deep copy is expensive), when to use immutable libraries (immer, Immutable.js), and custom clone functions for domain objects with methods.",
    },
    realWorldUse:
      "React state updates require new references (shallow copy of top-level is usually enough for arrays of primitives). Redux state management. Copying user input before validation.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["shallow-copy", "deep-copy", "objects"],
    related: ["JS046", "JS053", "JS039"],
  },
  {
    id: "JS055",
    file: "js",
    tier: "midground",
    topic: "ES6+ Features",
    question: "What is debounce and how does it differ from throttle?",
    quickAnswer:
      "Debounce delays execution until the event stops firing for N ms — fires once after quiet. Throttle fires at most once every N ms regardless — fires on a regular cadence.",
    answer:
      "**Debounce** postpones a function call until after a specified delay has passed since the last invocation. If the function is called again before the delay expires, the timer resets. Result: the function fires once, after the burst of events stops. **Throttle** limits a function to fire at most once per time window. Calls that arrive during the window are ignored (or deferred). Result: the function fires at a regular rate during continuous events. Use debounce for 'wait until the user stops doing X' (search input, resize handler). Use throttle for 'don't do X more than once per frame/second' (scroll position tracking, mouse move).",
    example: `function debounce(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function throttle(fn, limit) {
  let active = false;
  return function(...args) {
    if (active) return;
    active = true;
    fn.apply(this, args);
    setTimeout(() => active = false, limit);
  };
}

const dSearch = debounce(q => console.log('search:', q), 300);
dSearch('r'); dSearch('re'); dSearch('rea'); dSearch('react');
// Only fires once: 'search: react'

const tScroll = throttle(() => console.log('scroll'), 200);
// Called 10x rapidly — fires ~once per 200ms`,
    output: "search: react\nscroll",
    explanation:
      "Each `dSearch` call resets the 300ms timer. Only the last call ('react') fires the actual search after 300ms of quiet. `tScroll` fires immediately on first call, then ignores calls for 200ms, then allows one more — creates a regular cadence regardless of call frequency.",
    pitfall:
      "Using debounce for scroll/animation tracking — the handler fires after the user stops scrolling, missing all intermediate positions. Using throttle for a search-as-you-type input — every keystroke within the window is ignored, making the search feel laggy.",
    interviewerExpectation: {
      junior:
        "Knows both limit how often a function runs. May not know which to use when.",
      mid: "Distinguishes 'fires after quiet' vs 'fires on cadence'. Can implement both. Gives the right use case for each.",
      senior:
        "Implements debounce with leading/trailing edge options, throttle with leading/trailing control, discusses `requestAnimationFrame` as a built-in 60fps throttle, and React's `useDeferredValue` as a higher-level abstraction.",
    },
    realWorldUse:
      "Search-as-you-type input (debounce). Window resize handler (debounce). Infinite scroll position check (throttle). Mouse move for tooltip positioning (throttle).",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["debounce", "throttle", "performance"],
    related: ["JS013", "JS016", "JS001"],
  },
  {
    id: "JS056",
    file: "js",
    tier: "midground",
    topic: "Closures & Scope",
    question: "What is event delegation and why is it useful?",
    quickAnswer:
      "Event delegation attaches one listener to a parent instead of many listeners to each child. Events bubble up — the parent handler checks `event.target` to determine which child was clicked.",
    answer:
      "Event delegation exploits event bubbling: instead of attaching a listener to every child element, attach one listener to a common ancestor. When a child is interacted with, the event bubbles up to the ancestor, where the handler inspects `event.target` to determine which child triggered it. Benefits: lower memory (one listener vs hundreds), automatic handling of dynamically added children, simpler cleanup (remove one listener).",
    example: `// Without delegation: O(n) listeners
document.querySelectorAll('li').forEach(li => {
  li.addEventListener('click', e => console.log(e.target.textContent));
});

// With delegation: O(1) listener
document.querySelector('ul').addEventListener('click', function(e) {
  if (e.target.matches('li')) {
    console.log('clicked:', e.target.textContent);
  }
});

// Works for dynamically added items too:
const li = document.createElement('li');
li.textContent = 'New Item';
document.querySelector('ul').appendChild(li); // automatically handled`,
    output: "// (DOM interaction — output depends on what was clicked)",
    explanation:
      "The single `ul` listener captures all click events from its children as they bubble up. `e.target` is the actual element clicked — could be the `ul` itself or any descendant. The `matches('li')` guard ensures only `li` clicks are handled. New `li` elements added dynamically are automatically covered — they bubble to the same parent listener.",
    pitfall:
      "Using `e.currentTarget` instead of `e.target`. `currentTarget` is always the element the listener is attached to (the `ul`). `target` is the element that was actually clicked. Also: `stopPropagation()` inside a child breaks delegation.",
    interviewerExpectation: {
      junior: "Knows you can put listeners on parent elements.",
      mid: "Explains bubbling, `event.target` vs `currentTarget`, dynamic child handling, and memory benefit.",
      senior:
        "Discusses capture vs bubble phase, `stopPropagation` breaking delegation, `closest()` for matching ancestor elements, and framework implementations (React's synthetic event system is one global delegated listener).",
    },
    realWorldUse:
      "React's entire event system is event delegation — one listener per event type at the root. Virtual lists with thousands of items. Dynamic content (chat messages, todo items).",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["events", "delegation", "dom"],
    related: ["JS013", "JS030", "JS031"],
  },
  {
    id: "JS057",
    file: "js",
    tier: "surface",
    topic: "Memory & Garbage Collection",
    question: "What is a `WeakSet` and how does it differ from `Set`?",
    quickAnswer:
      "`WeakSet` holds weak references to objects — entries are GC'd when the object becomes unreachable. `Set` holds strong references. `WeakSet` is not iterable, has no size, and only stores objects.",
    answer:
      "A `WeakSet` is like a `Set` but holds weak references to its values. Only objects can be stored (not primitives). When an object in a `WeakSet` becomes unreachable elsewhere, the GC can collect it and the `WeakSet` entry disappears automatically. `WeakSet` has no `size`, no `.forEach`, and is not iterable — because the contents can change unpredictably as GC runs. `Set` holds strong references: stored objects won't be collected as long as the `Set` exists.",
    example: `const seen = new WeakSet();

function process(obj) {
  if (seen.has(obj)) {
    console.log('already processed');
    return;
  }
  seen.add(obj);
  console.log('processing:', obj.id);
}

let a = { id: 1 };
let b = { id: 2 };

process(a); // processing: 1
process(a); // already processed
process(b); // processing: 2

a = null;   // WeakSet entry for {id:1} can now be GC'd
// No leak — unlike a Set which would keep {id:1} alive`,
    output: "processing: 1\nalready processed\nprocessing: 2",
    explanation:
      "`seen` tracks which objects have been processed. When `a = null`, no strong references to `{id:1}` remain — the `WeakSet` won't prevent GC. With a regular `Set`, `{id:1}` would stay alive for as long as `seen` exists, leaking memory if `process` is called with many short-lived objects.",
    pitfall:
      "Trying to store primitives in a `WeakSet`: `weakSet.add(42)` throws `TypeError`. `WeakSet` only accepts objects because weak references to primitives are meaningless.",
    interviewerExpectation: {
      junior: "Has heard of WeakSet. Knows it's like Set but weak.",
      mid: "Explains weak reference semantics, non-iterability, objects-only restriction, and the memory advantage.",
      senior:
        "Discusses the 'visited' and 'tagged' use cases, how `WeakSet` enables the 'brands' pattern in private class fields, and `FinalizationRegistry` as a complementary API.",
    },
    realWorldUse:
      "Tracking 'visited' objects in a graph traversal without preventing GC. 'Branding' objects (marking which DOM nodes have been initialized by a library). Preventing infinite recursion in deep clone utilities.",
    estimatedTime: "30 sec",
    interviewFrequency: "Low",
    tags: ["weakset", "memory", "garbage-collection"],
    related: ["JS033", "JS030", "JS043"],
  },
  {
    id: "JS058",
    file: "js",
    tier: "midground",
    topic: "Execution Context & Call Stack",
    question:
      "What does the `instanceof` operator do, and what is its limitation?",
    quickAnswer:
      "`instanceof` checks whether a constructor's `prototype` property appears anywhere in an object's prototype chain. It breaks across different realms (iframes, workers).",
    answer:
      "`instanceof` walks the `[[Prototype]]` chain of the left operand looking for the `prototype` property of the right operand. If found, returns `true`. It does not check the actual constructor that was used — it checks the prototype chain. The key limitation: if the object was created in a different realm (iframe, worker, VM context in Node), each realm has its own `Array`, `Object`, etc. — so `arr instanceof Array` returns `false` for an array from another frame, even though it's a genuine array.",
    example: `class Animal {}
class Dog extends Animal {}

const d = new Dog();
console.log(d instanceof Dog);    // true
console.log(d instanceof Animal); // true — chain: Dog.prototype → Animal.prototype
console.log(d instanceof Object); // true — everything inherits from Object.prototype

// The limitation — prototype replacement breaks it
const obj = {};
Object.setPrototypeOf(obj, null);
console.log(obj instanceof Object); // false

// Customize instanceof with Symbol.hasInstance
class EvenNumber {
  static [Symbol.hasInstance](num) {
    return typeof num === 'number' && num % 2 === 0;
  }
}
console.log(2 instanceof EvenNumber);  // true
console.log(3 instanceof EvenNumber);  // false`,
    output: "true\ntrue\ntrue\nfalse\ntrue\nfalse",
    explanation:
      "`d instanceof Dog` checks if `Dog.prototype` is in `d`'s prototype chain — it is. `d instanceof Animal` — `Animal.prototype` is also in the chain (via `Dog extends Animal`). After `setPrototypeOf(obj, null)`, the chain is empty — `Object.prototype` is not in it. `Symbol.hasInstance` lets you fully customize `instanceof` behavior.",
    pitfall:
      "Using `instanceof Array` for cross-frame array detection. Use `Array.isArray(val)` instead — it works across realms. Similarly, `instanceof` is unreliable for primitive wrapper objects: `'hello' instanceof String` is `false`.",
    interviewerExpectation: {
      junior: "Knows `instanceof` checks type. Can use it.",
      mid: "Explains prototype chain traversal, knows the cross-realm limitation, prefers `Array.isArray` and `typeof` for type checks.",
      senior:
        "Implements custom `instanceof` via `Symbol.hasInstance`, discusses `Object.prototype.toString.call(val)` for reliable type detection, and explains `Reflect.getPrototypeOf` as the spec-level mechanism.",
    },
    realWorldUse:
      "Type guards in TypeScript (narrows the type). Error type checking (`err instanceof TypeError`). Plugin systems checking if objects implement a specific interface.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["instanceof", "prototypes", "types"],
    related: ["JS007", "JS010", "JS011"],
  },
  {
    id: "JS059",
    file: "js",
    tier: "midground",
    topic: "Event Loop & Async",
    question: "What is `AbortController` and when would you use it?",
    quickAnswer:
      "`AbortController` provides an `AbortSignal` that you pass to `fetch` (or other async APIs) to cancel an in-flight operation. Call `controller.abort()` to cancel.",
    answer:
      "`AbortController` creates a controller/signal pair. Pass the `signal` to `fetch`, `addEventListener`, or any AbortSignal-aware API. Call `controller.abort()` to send a cancellation. `fetch` rejects with an `AbortError`. The signal can also be passed to your own async code — check `signal.aborted` or listen for `signal`'s `abort` event. Primary use cases: cancel a fetch when the user navigates away, cancel a previous search request when a new one starts (race condition prevention), and timeout a fetch after N milliseconds.",
    example: `async function fetchWithTimeout(url, timeoutMs = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    return await res.json();
  } catch (err) {
    if (err.name === 'AbortError') {
      console.log('Request timed out or was aborted');
    } else {
      throw err;
    }
  }
}

// React pattern: cancel on unmount
// useEffect(() => {
//   const ctrl = new AbortController();
//   fetch('/api/data', { signal: ctrl.signal }).then(...);
//   return () => ctrl.abort(); // cleanup
// }, []);`,
    output: "Request timed out or was aborted",
    explanation:
      "`controller.abort()` fires after 5 seconds. `fetch` detects the signal and rejects with an `AbortError`. `clearTimeout` cancels the timer if the fetch succeeds first. Checking `err.name === 'AbortError'` distinguishes user-requested cancellation from network errors.",
    pitfall:
      "Not checking `err.name === 'AbortError'` before handling errors — treating abortion as a real error logs confusing messages. Also: aborting doesn't cancel the server-side work, only the client-side handling of the response.",
    interviewerExpectation: {
      junior: "Has not heard of AbortController.",
      mid: "Can implement fetch cancellation. Knows the React cleanup pattern.",
      senior:
        "Discusses signal sharing across multiple fetches, `AbortSignal.timeout(ms)` as a shortcut (no manual timer needed), passing signals into custom async generators, and Node.js support (`fetch` and `readline` accept signals).",
    },
    realWorldUse:
      "React `useEffect` cleanup to cancel in-flight requests when component unmounts or deps change. Search-as-you-type: abort previous request when new character typed. Implementing request timeouts without `Promise.race`.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["fetch", "abort-controller", "async"],
    related: ["JS017", "JS018", "JS020"],
  },
  {
    id: "JS060",
    file: "js",
    tier: "bedrock",
    topic: "Prototypes & this",
    question:
      "What does strict mode change about `this`, and why does it matter for modern JavaScript?",
    quickAnswer:
      "In strict mode, an unbound function call sets `this` to `undefined` instead of the global object. ES modules and class bodies are always in strict mode.",
    answer:
      "Strict mode (`'use strict'`) changes several behaviors: `this` in a plain function call is `undefined` instead of the global object (`window`/`global`). Accidental global variable creation throws a `ReferenceError` instead of silently creating a property. Duplicate parameter names throw. `delete` on variables throws. `with` is banned. For `this`, the practical effect: if you call an unbound function (`const fn = obj.method; fn()`), in sloppy mode `this` is the global object — dangerous and confusing. In strict mode, it's `undefined` — which throws when you access properties, surfacing the bug immediately.",
    example: `// Sloppy mode
function sloppyThis() { return this; }
console.log(sloppyThis() === globalThis); // true (global object)

// Strict mode
function strictThis() { 'use strict'; return this; }
console.log(strictThis()); // undefined

// Classes and modules are always strict
class Foo {
  getThis() { return this; }
}
const { getThis } = new Foo();
console.log(getThis()); // undefined — strict, this lost on extraction

// Accidental global (strict prevents it)
function leaky() {
  // 'use strict';
  leaked = 'oops'; // creates global in sloppy, throws in strict
}`,
    output: "true\nundefined\nundefined",
    explanation:
      "In sloppy mode, `this` in an unbound call defaults to the global object — any method call that accidentally loses its binding silently modifies globals. Strict mode surfaces this as `undefined` access, throwing immediately. Classes are always strict — which is why `const { getThis } = new Foo(); getThis()` gives `undefined` (the binding is lost, strict `this` applies).",
    pitfall:
      "Forgetting that ES modules and class bodies are automatically strict. A class method extracted and called as a plain function will have `this === undefined` — this surprises developers who expect sloppy-mode global fallback.",
    interviewerExpectation: {
      junior: "Knows `'use strict'` exists. May not know what it changes.",
      mid: "Explains the `this` difference, knows classes/modules are always strict, names 2-3 other strict mode changes.",
      senior:
        "Explains why strict mode is critical for security (no accidental globals), discusses how strict mode affects `eval`, `arguments` object changes, and why bundlers output strict mode code by default.",
    },
    realWorldUse:
      "All modern JavaScript (ESM, TypeScript output, bundler output) runs in strict mode. Essential for class-based code. Prevents entire categories of sloppy-mode bugs.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["strict-mode", "this", "es6"],
    related: ["JS008", "JS052", "JS050"],
  },
];
