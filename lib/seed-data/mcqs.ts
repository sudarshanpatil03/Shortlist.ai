import type { McqQuestionItem } from "@/lib/schemas";

export const SEED_MCQS: McqQuestionItem[] = [
  // ==================== DSA (Arrays, Trees, DP, Graphs) ====================
  {
    category: "DSA (Arrays, Trees, DP, Graphs)",
    difficulty: "Normal",
    question:
      "What is the worst-case time complexity of searching for an element in a balanced Binary Search Tree (such as an AVL tree or Red-Black tree) with n nodes?",
    codeSnippet: null,
    options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
    correctIndex: 1,
    explanation:
      "A self-balancing BST maintains height O(log n). Because each comparison eliminates one subtree, search traverses at most the height of the tree: O(log n).",
  },
  {
    category: "DSA (Arrays, Trees, DP, Graphs)",
    difficulty: "Normal",
    question:
      "Which data structure gives O(1) amortized insertion at the back and O(1) random index access?",
    codeSnippet: null,
    options: [
      "Singly Linked List",
      "Dynamic Array (e.g., std::vector / Python list)",
      "Binary Heap",
      "Doubly Linked List",
    ],
    correctIndex: 1,
    explanation:
      "Dynamic arrays store elements contiguously (O(1) index access) and double capacity upon overflow, giving O(1) amortized push_back.",
  },
  {
    category: "DSA (Arrays, Trees, DP, Graphs)",
    difficulty: "Intermediate",
    question:
      "What does the following BFS-based algorithm detect in an undirected graph?",
    codeSnippet: `// color[u] in {-1 (unvisited), 0, 1}
for (int start = 0; start < n; start++) {
  if (color[start] != -1) continue;
  queue<int> q;
  q.push(start);
  color[start] = 0;
  while (!q.empty()) {
    int u = q.front(); q.pop();
    for (int v : adj[u]) {
      if (color[v] == -1) { color[v] = 1 - color[u]; q.push(v); }
      else if (color[v] == color[u]) return false;
    }
  }
}
return true;`,
    options: [
      "Topological ordering existence",
      "Whether the graph is Bipartite (2-colorable)",
      "Minimum Spanning Tree validity",
      "Eulerian circuit existence",
    ],
    correctIndex: 1,
    explanation:
      "Alternating 0/1 coloring across edges via BFS checks if there are no odd-length cycles, which is the exact necessary and sufficient condition for a graph to be bipartite.",
  },
  {
    category: "DSA (Arrays, Trees, DP, Graphs)",
    difficulty: "Intermediate",
    question:
      "In 0/1 Knapsack with N items and capacity W, which loop direction allows optimizing space from O(N * W) to O(W) using a 1D array dp[0..W]?",
    codeSnippet: `for (int i = 0; i < N; i++) {
  // Which loop order for w?
  dp[w] = Math.max(dp[w], dp[w - weight[i]] + value[i]);
}`,
    options: [
      "Iterate w from weight[i] up to W (ascending)",
      "Iterate w from W down to weight[i] (descending)",
      "Iterate w from 0 to N",
      "Loop direction does not matter for 0/1 Knapsack",
    ],
    correctIndex: 1,
    explanation:
      "Iterating w descending from W down to weight[i] guarantees dp[w - weight[i]] still holds the state from row (i - 1), preventing the same item from being picked multiple times (which would be Unbounded Knapsack).",
  },
  {
    category: "DSA (Arrays, Trees, DP, Graphs)",
    difficulty: "Hard",
    question:
      "Consider Dijkstra's algorithm vs. Bellman-Ford vs. 0-1 BFS. Which statement is TRUE?",
    codeSnippet: null,
    options: [
      "Standard Dijkstra with a binary heap always produces correct shortest paths if negative-weight edges exist without negative cycles.",
      "0-1 BFS using a double-ended queue (deque) computes single-source shortest paths on graphs with edge weights in {0, 1} in O(V + E) time.",
      "Bellman-Ford runs in O(V log E) time on sparse graphs.",
      "Floyd-Warshall cannot detect negative cycles.",
    ],
    correctIndex: 1,
    explanation:
      "0-1 BFS pushes 0-weight neighbors to the front of the deque and 1-weight neighbors to the back, keeping the deque monotonic and achieving O(V + E) without heap overhead. Standard Dijkstra fails on negative edges even without negative cycles.",
  },

  // ==================== HTML & CSS ====================
  {
    category: "HTML & CSS",
    difficulty: "Normal",
    question:
      "Which CSS property creates a grid container and defines equal-width 3-column tracks?",
    codeSnippet: `.container {
  display: grid;
  /* missing property */
}`,
    options: [
      "grid-template-rows: repeat(3, 1fr);",
      "grid-template-columns: repeat(3, 1fr);",
      "grid-auto-flow: column 3;",
      "flex-direction: row-3;",
    ],
    correctIndex: 1,
    explanation:
      "`grid-template-columns: repeat(3, 1fr)` defines 3 equal fractional columns inside a CSS Grid container.",
  },
  {
    category: "HTML & CSS",
    difficulty: "Normal",
    question:
      "In the CSS Box Model, if an element has `width: 200px; padding: 20px; border: 5px solid;` and `box-sizing: border-box;`, what is its rendered outer width?",
    codeSnippet: null,
    options: ["200px", "225px", "245px", "250px"],
    correctIndex: 0,
    explanation:
      "With `box-sizing: border-box`, padding and border are included inside the specified `width`, so the total rendered width remains 200px.",
  },
  {
    category: "HTML & CSS",
    difficulty: "Intermediate",
    question:
      "What is the CSS specificity tuple (ID, Class/Attr/Pseudo-class, Element/Pseudo-element) of `#nav .item > a:hover`?",
    codeSnippet: `#nav .item > a:hover { color: #10B981; }`,
    options: ["(1, 1, 2)", "(1, 2, 1)", "(0, 3, 1)", "(1, 2, 2)"],
    correctIndex: 1,
    explanation:
      "`#nav` = 1 ID, `.item` + `:hover` = 2 classes/pseudo-classes, `a` = 1 element. The child combinator `>` adds zero specificity. Result: (1, 2, 1).",
  },
  {
    category: "HTML & CSS",
    difficulty: "Intermediate",
    question:
      "Why might `position: sticky; top: 0;` fail to stick inside a parent section?",
    codeSnippet: null,
    options: [
      "Because `position: sticky` requires `z-index: 999` to activate.",
      "Because an ancestor element has `overflow: hidden`, `overflow: auto`, or `overflow: scroll` without a constrained height.",
      "Because `sticky` only works on `<span>` elements.",
      "Because `top: 0` disables sticky positioning.",
    ],
    correctIndex: 1,
    explanation:
      "Any ancestor with `overflow` other than `visible` becomes the nearest scrollport for sticky positioning, preventing it from sticking relative to the viewport.",
  },
  {
    category: "HTML & CSS",
    difficulty: "Hard",
    question:
      "Which CSS property combination isolates a component's stacking context so child `z-index: 9999` cannot overlap sibling modals outside the component?",
    codeSnippet: `.card {
  /* creates new stacking context */
}`,
    options: [
      "display: block; overflow: visible;",
      "isolation: isolate;",
      "pointer-events: none;",
      "position: static; z-index: 1;",
    ],
    correctIndex: 1,
    explanation:
      "`isolation: isolate;` explicitly creates a new stacking context without altering layout, transforms, or opacity. `z-index` on `position: static` does nothing.",
  },

  // ==================== JavaScript / TypeScript ====================
  {
    category: "JavaScript / TypeScript",
    difficulty: "Normal",
    question: "What does `typeof null` evaluate to in JavaScript?",
    codeSnippet: `console.log(typeof null);`,
    options: ['"null"', '"undefined"', '"object"', '"boolean"'],
    correctIndex: 2,
    explanation:
      'Due to a legacy bug from the first version of JavaScript (type tag `000` for objects), `typeof null` famously returns `"object"`.',
  },
  {
    category: "JavaScript / TypeScript",
    difficulty: "Intermediate",
    question: "What is the exact console output order of the following event loop snippet?",
    codeSnippet: `console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => console.log("C"));
console.log("D");`,
    options: ["A, B, C, D", "A, D, B, C", "A, D, C, B", "A, C, D, B"],
    correctIndex: 2,
    explanation:
      "Synchronous logs (`A`, `D`) execute first on the call stack, then the microtask queue (`Promise.then` -> `C`) drains completely before the macrotask queue (`setTimeout` -> `B`).",
  },
  {
    category: "JavaScript / TypeScript",
    difficulty: "Intermediate",
    question:
      "In TypeScript, what is the difference between `unknown` and `any`?",
    codeSnippet: `function handle(val: unknown) {
  // val.toUpperCase(); -> Compile error!
  if (typeof val === "string") {
    return val.toUpperCase();
  }
}`,
    options: [
      "There is no difference; both disable type checking.",
      "`unknown` is type-safe and requires type narrowing before accessing properties, whereas `any` bypasses type checking entirely.",
      "`unknown` can only hold primitives, while `any` can hold objects.",
      "`unknown` is removed at runtime while `any` stays.",
    ],
    correctIndex: 1,
    explanation:
      "`unknown` is the type-safe top type in TypeScript: you can assign anything to it, but you must narrow its type (e.g., via `typeof` or a type guard) before operating on it.",
  },
  {
    category: "JavaScript / TypeScript",
    difficulty: "Hard",
    question: "What does the following closure + `var` vs `let` snippet log?",
    codeSnippet: `const fns = [];
for (var i = 0; i < 3; i++) {
  fns.push(() => i);
}
console.log(fns.map(fn => fn()));`,
    options: ["[0, 1, 2]", "[3, 3, 3]", "[2, 2, 2]", "[undefined, undefined, undefined]"],
    correctIndex: 1,
    explanation:
      "`var` is function-scoped (not block-scoped), so all three arrow functions close over the same `i` binding, which equals `3` when the loop finishes.",
  },
  {
    category: "JavaScript / TypeScript",
    difficulty: "Hard",
    question:
      "In TypeScript utility types, what does `type NonNullKeys<T> = { [K in keyof T]-?: NonNullable<T[K]> }` accomplish?",
    codeSnippet: null,
    options: [
      "Makes all properties optional and nullable.",
      "Removes optional (`?`) modifiers and strips `null | undefined` from every property type in `T`.",
      "Picks only keys whose values are functions.",
      "Converts all property values to `never`.",
    ],
    correctIndex: 1,
    explanation:
      "The `-?` mapping modifier removes optionality from every key, and `NonNullable<T[K]>` excludes `null` and `undefined` from each property's value type.",
  },

  // ==================== Python ====================
  {
    category: "Python",
    difficulty: "Normal",
    question: "What is the output of slicing `s[::-1]` on `s = 'roast'`?",
    codeSnippet: `s = "roast"
print(s[::-1])`,
    options: ['"roast"', '"tsaor"', '"t"', "Raises ValueError"],
    correctIndex: 1,
    explanation:
      "A step of `-1` in Python slice notation traverses the sequence in reverse order, returning `'tsaor'`.",
  },
  {
    category: "Python",
    difficulty: "Intermediate",
    question: "What is printed by the following mutable default argument trap?",
    codeSnippet: `def append_item(val, bucket=[]):
    bucket.append(val)
    return bucket

print(append_item(1))
print(append_item(2))`,
    options: ["[1] then [2]", "[1] then [1, 2]", "[1, 2] then [1, 2]", "TypeError"],
    correctIndex: 1,
    explanation:
      "Default parameter expressions in Python are evaluated once at function definition time, not on each call. The same list object is mutated across calls.",
  },
  {
    category: "Python",
    difficulty: "Intermediate",
    question:
      "Why does `is` behave differently from `==` for integers or strings in Python?",
    codeSnippet: `a = 1000
b = 1000
print(a == b, a is b)`,
    options: [
      "`==` checks object identity; `is` checks value equality.",
      "`==` checks value equality (`__eq__`); `is` checks object identity (`id(a) == id(b)`).",
      "`is` always returns True for identical numbers.",
      "`==` only works on strings.",
    ],
    correctIndex: 1,
    explanation:
      "`==` compares values, while `is` compares memory identity (`id()`). CPython caches small integers (-5 to 256), so `1000 is 1000` across separate statements can be `False`.",
  },
  {
    category: "Python",
    difficulty: "Hard",
    question: "What does the following generator expression + `next()` snippet output?",
    codeSnippet: `nums = [1, 2, 3]
gen = (x * 10 for x in nums)
nums = [4, 5, 6]
print(list(gen))`,
    options: ["[40, 50, 60]", "[10, 20, 30]", "[1, 2, 3]", "StopIteration"],
    correctIndex: 1,
    explanation:
      "The iterable expression (`nums`) in a generator expression is bound immediately when the generator is created, whereas the body (`x * 10`) is evaluated lazily. Rebinding `nums` afterward does not affect `gen`.",
  },
  {
    category: "Python",
    difficulty: "Hard",
    question:
      "In Python `asyncio`, what happens if you call `time.sleep(2)` inside an `async def` coroutine?",
    codeSnippet: `async def handler():
    time.sleep(2)
    return "done"`,
    options: [
      "The event loop automatically converts `time.sleep` into a non-blocking await.",
      "It blocks the entire event loop thread for 2 seconds, freezing all concurrent coroutines.",
      "Python raises a SyntaxError.",
      "It spawns a background thread automatically.",
    ],
    correctIndex: 1,
    explanation:
      "`time.sleep()` is synchronous and blocks the single OS thread running the asyncio event loop. Use `await asyncio.sleep(2)` instead.",
  },

  // ==================== Java ====================
  {
    category: "Java",
    difficulty: "Normal",
    question: "What is the output of comparing two `new String(...)` objects with `==` vs `.equals()`?",
    codeSnippet: `String a = new String("java");
String b = new String("java");
System.out.println((a == b) + " " + a.equals(b));`,
    options: ["true true", "false true", "true false", "false false"],
    correctIndex: 1,
    explanation:
      "`new String(...)` allocates distinct heap objects, so reference equality `a == b` is `false`, while `.equals()` compares character sequences and returns `true`.",
  },
  {
    category: "Java",
    difficulty: "Intermediate",
    question:
      "In Java, what happens when a `HashMap` key class overrides `equals()` without overriding `hashCode()`?",
    codeSnippet: null,
    options: [
      "Compilation fails with an error.",
      "Two logically equal keys may land in different hash buckets, causing `map.get(equalKey)` to return `null`.",
      "The HashMap automatically uses reflection to compute a matching hash.",
      "Keys are stored in sorted order instead.",
    ],
    correctIndex: 1,
    explanation:
      "Java's `hashCode()` contract requires that if `a.equals(b)` is true, `a.hashCode() == b.hashCode()`. Otherwise `HashMap` looks in the wrong bucket.",
  },
  {
    category: "Java",
    difficulty: "Intermediate",
    question: "What is the output of the following `finally` block behavior in Java?",
    codeSnippet: `static int test() {
  try {
    return 1;
  } finally {
    return 2;
  }
}`,
    options: ["1", "2", "Compilation error", "Throws IllegalStateException"],
    correctIndex: 1,
    explanation:
      "`finally` executes even after a `return` statement inside `try`. A `return` inside `finally` overrides the pending return value, returning `2`.",
  },
  {
    category: "Java",
    difficulty: "Hard",
    question:
      "What does the `volatile` keyword guarantee in the Java Memory Model (JMM) that non-volatile fields do not?",
    codeSnippet: null,
    options: [
      "Atomicity for compound operations like `count++`.",
      "Visibility of writes across threads (happens-before edge) and prevention of instruction reordering around the volatile read/write.",
      "Mutual exclusion locking like `synchronized`.",
      "Automatic garbage collection priority.",
    ],
    correctIndex: 1,
    explanation:
      "`volatile` guarantees cross-thread visibility and ordering (happens-before), but does NOT make compound read-modify-write operations like `count++` atomic (use `AtomicInteger` for that).",
  },
  {
    category: "Java",
    difficulty: "Hard",
    question:
      "Due to Java Generics type erasure, why is `new ArrayList<String>().getClass() == new ArrayList<Integer>().getClass()` true?",
    codeSnippet: null,
    options: [
      "Because `String` and `Integer` share the same runtime class.",
      "Because generic type arguments are erased to raw `ArrayList` at compile time, leaving a single runtime `Class` object.",
      "Because Java caches all empty ArrayLists.",
      "It actually evaluates to `false`.",
    ],
    correctIndex: 1,
    explanation:
      "At runtime, generic type parameters (`<String>`, `<Integer>`) are erased, so both instances have the identical runtime class `java.util.ArrayList`.",
  },

  // ==================== C++ ====================
  {
    category: "C++",
    difficulty: "Normal",
    question: "Which C++ smart pointer enforces exclusive single ownership and cannot be copied (only moved)?",
    codeSnippet: null,
    options: [
      "std::shared_ptr",
      "std::unique_ptr",
      "std::weak_ptr",
      "std::auto_ptr (deprecated)",
    ],
    correctIndex: 1,
    explanation:
      "`std::unique_ptr` models sole ownership with deleted copy constructor/assignment and supports `std::move` for ownership transfer with zero overhead.",
  },
  {
    category: "C++",
    difficulty: "Intermediate",
    question: "Why should a base class with virtual methods have a `virtual` destructor?",
    codeSnippet: `class Base {
public:
  virtual void run() {}
  ~Base() {} // Non-virtual!
};
Base* ptr = new Derived();
delete ptr;`,
    options: [
      "To allow multiple inheritance.",
      "Deleting a Derived object through a Base pointer without a virtual destructor causes undefined behavior and skips Derived's destructor.",
      "Without a virtual destructor, `new Derived()` fails to compile.",
      "It makes `sizeof(Base)` smaller.",
    ],
    correctIndex: 1,
    explanation:
      "If the base destructor is non-virtual, `delete ptr` invokes only `~Base()`, leaking Derived resources and triggering undefined behavior per the C++ standard.",
  },
  {
    category: "C++",
    difficulty: "Intermediate",
    question:
      "What is the time complexity of `std::unordered_map::find()` on average vs. worst-case (adversarial hash collisions)?",
    codeSnippet: null,
    options: [
      "O(1) average, O(log n) worst-case",
      "O(1) average, O(n) worst-case",
      "O(log n) average, O(n) worst-case",
      "O(1) strictly in all cases",
    ],
    correctIndex: 1,
    explanation:
      "`std::unordered_map` uses hash buckets (separate chaining). Average lookup is O(1), while worst-case with all keys colliding in one bucket is O(n).",
  },
  {
    category: "C++",
    difficulty: "Hard",
    question: "What does `std::move(x)` actually do at runtime?",
    codeSnippet: `std::string a = "hello";
std::string b = std::move(a);`,
    options: [
      "It physically copies and zeroes out `a`'s memory immediately.",
      "`std::move` itself performs zero runtime work—it is purely an unconditional cast to an rvalue reference (`T&&`), enabling the move constructor of `b` to steal `a`'s resources.",
      "It frees `a` from the stack.",
      "It triggers a background thread transfer.",
    ],
    correctIndex: 1,
    explanation:
      "`std::move` is simply `static_cast<typename std::remove_reference<T>::type&&>(t)`. The actual resource transfer happens inside `std::string`'s move constructor.",
  },
  {
    category: "C++",
    difficulty: "Hard",
    question:
      "What happens when you push elements to a `std::vector` and exceed its `capacity()` while holding an iterator or reference to an element?",
    codeSnippet: `std::vector<int> v = {1, 2};
auto it = v.begin();
v.push_back(3); // triggers reallocation`,
    options: [
      "The iterator automatically updates to the new buffer.",
      "All iterators, pointers, and references to elements in the vector are invalidated (dangling).",
      "Only `v.end()` is invalidated.",
      "`std::vector` throws `std::bad_alloc`.",
    ],
    correctIndex: 1,
    explanation:
      "Reallocation allocates a larger contiguous buffer, moves/copies elements, and frees the old buffer—invalidating every prior iterator, pointer, and reference.",
  },

  // ==================== SQL ====================
  {
    category: "SQL",
    difficulty: "Normal",
    question: "What is the logical execution order of clauses in a standard SQL `SELECT` query?",
    codeSnippet: `SELECT department, COUNT(*)
FROM employees
WHERE salary > 50000
GROUP BY department
HAVING COUNT(*) > 3
ORDER BY COUNT(*) DESC;`,
    options: [
      "SELECT -> FROM -> WHERE -> GROUP BY -> HAVING -> ORDER BY",
      "FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY",
      "FROM -> GROUP BY -> WHERE -> HAVING -> SELECT -> ORDER BY",
      "WHERE -> FROM -> SELECT -> GROUP BY -> HAVING -> ORDER BY",
    ],
    correctIndex: 1,
    explanation:
      "SQL evaluates tables (`FROM`), filters rows (`WHERE`), groups (`GROUP BY`), filters groups (`HAVING`), computes projections (`SELECT`), and finally sorts (`ORDER BY`).",
  },
  {
    category: "SQL",
    difficulty: "Intermediate",
    question:
      "Which SQL pattern correctly finds the second highest distinct salary in an `employees` table (handling ties and fewer than 2 distinct salaries)?",
    codeSnippet: null,
    options: [
      "SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);",
      "SELECT salary FROM employees LIMIT 1 OFFSET 1;",
      "SELECT MIN(salary) FROM employees;",
      "SELECT salary FROM employees WHERE ROWNUM = 2;",
    ],
    correctIndex: 0,
    explanation:
      "Filtering `salary < (SELECT MAX(salary) ...)` and taking `MAX` handles duplicate top salaries cleanly and returns `NULL` when fewer than 2 distinct salaries exist.",
  },
  {
    category: "SQL",
    difficulty: "Intermediate",
    question:
      "What is the difference between `LEFT JOIN` filtering in the `ON` clause vs. the `WHERE` clause?",
    codeSnippet: `-- Query A:
SELECT u.id, o.id FROM users u LEFT JOIN orders o ON u.id = o.user_id AND o.status = 'paid';
-- Query B:
SELECT u.id, o.id FROM users u LEFT JOIN orders o ON u.id = o.user_id WHERE o.status = 'paid';`,
    options: [
      "Both queries always return the exact same rows.",
      "Query A keeps all users (with NULL orders if none are paid); Query B turns the LEFT JOIN into an effective INNER JOIN by dropping users whose `o.status` is NULL.",
      "Query B runs faster because WHERE runs before JOIN.",
      "Query A throws a syntax error.",
    ],
    correctIndex: 1,
    explanation:
      "Conditions in `ON` filter the joined table before preserving unmatched left rows. Conditions in `WHERE` filter after the join, discarding NULL-padded rows where `o.status = 'paid'` is false.",
  },
  {
    category: "SQL",
    difficulty: "Hard",
    question:
      "What is the difference between `RANK()` and `DENSE_RANK()` in SQL window functions when two rows tie for 1st place?",
    codeSnippet: `SELECT name, score,
  RANK() OVER (ORDER BY score DESC) AS r,
  DENSE_RANK() OVER (ORDER BY score DESC) AS dr
FROM players;`,
    options: [
      "`RANK()` gives 1, 1, 2; `DENSE_RANK()` gives 1, 1, 3.",
      "`RANK()` gives 1, 1, 3 (leaves gaps); `DENSE_RANK()` gives 1, 1, 2 (no gaps).",
      "`RANK()` ignores ties completely.",
      "They are aliases for the exact same function.",
    ],
    correctIndex: 1,
    explanation:
      "`RANK()` skips numbers after ties (1, 1, 3), whereas `DENSE_RANK()` assigns consecutive ranks without gaps (1, 1, 2).",
  },
  {
    category: "SQL",
    difficulty: "Hard",
    question:
      "Given a composite B-Tree index `INDEX idx_user_status_created (user_id, status, created_at)`, which query CANNOT efficiently use the leading index prefix?",
    codeSnippet: null,
    options: [
      "WHERE user_id = 42 AND status = 'active'",
      "WHERE user_id = 42 ORDER BY status",
      "WHERE status = 'active' AND created_at > '2025-01-01'",
      "WHERE user_id = 42",
    ],
    correctIndex: 2,
    explanation:
      "B-Tree composite indexes follow the leftmost prefix rule. Filtering on `(status, created_at)` without constraining `user_id` cannot seek the leftmost column of the B-Tree.",
  },
];
