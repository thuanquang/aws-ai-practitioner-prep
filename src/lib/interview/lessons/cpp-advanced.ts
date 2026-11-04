import type { InterviewLessonSet } from '../lesson-types';

/**
 * Module 3 (language, libraries, ABI) and Module 4 (concurrency).
 * Compiler and sanitizer output quoted here came from GCC 13.3 on Ubuntu 24.04 (WSL), abridged where marked.
 */
export const cppAdvancedLessons: InterviewLessonSet = {
  'language-virtual': {
    minutes: 30,
    problem: `An agent adds a plugin system to the SDK. Each detection check derives from a base class \`ProductCheck\`, and the SDK stores the checks in a \`std::vector<std::unique_ptr<ProductCheck>>\`. Tests pass, but a memory profile of a vendor's app shows a leak every time the checks are reloaded. \`ProductCheck\` has no virtual destructor, so the derived parts of each check are never destroyed.`,
    sections: [
      {
        title: 'Virtual and non-virtual calls',
        body: `A **class** groups data and **member functions** (methods). A \`struct\` is a class whose members are public by default. \`struct Derived : Base\` means \`Derived\` **inherits** from \`Base\`, so a \`Base*\` pointer can point to a \`Derived\` object.

In Dart and Python, every method can be overridden, and a call always reaches the real object's method. C++ works like C#: a method can be overridden only if the base class marks it \`virtual\`. Without \`virtual\`, the compiler picks the function from the **static type**, the type written in the code (\`Base*\`). With \`virtual\`, the program picks it at run time from the **dynamic type**, the type of the actual object (\`Derived\`).

\`\`\`cpp
#include <iostream>

struct Base {
    void name() { std::cout << "Base::name\\n"; }            // non-virtual
    virtual void speak() { std::cout << "Base::speak\\n"; }   // virtual
    virtual ~Base() = default;   // virtual destructor; = default: compiler writes the body
};

struct Derived : Base {
    void name() { std::cout << "Derived::name\\n"; }         // hides Base::name
    void speak() override { std::cout << "Derived::speak\\n"; }
};

int main() {
    Derived d;
    Base* p = &d;
    p->name();    // chosen at compile time from Base*
    p->speak();   // chosen at run time from the object
}
\`\`\`

Output with GCC 13:

\`\`\`
Base::name
Derived::speak
\`\`\`

A non-virtual function with the same name in \`Derived\` only **hides** the base one. It is used when the static type is \`Derived\`, never through a \`Base*\`. \`override\` asks the compiler to check that a base class has a matching virtual function, so a typo in the signature becomes a build error instead of a new function nobody calls.`,
      },
      {
        title: 'How the vtable finds the right function',
        body: `The C++ standard only says what a virtual call must do. GCC, Clang and MSVC implement it the same way:

- Each class with virtual functions gets one **vtable** (virtual table), an array of function addresses with one **slot** per virtual function.
- Each object gets a hidden pointer, the **vptr**, which the constructor points at the vtable of the object's class.
- \`p->speak()\` reads the vptr from the object, reads the \`speak\` slot from the table, and calls that address.

A virtual call therefore costs two memory reads and an **indirect call** (a call to an address loaded at run time). The compiler usually cannot **inline** it, meaning copy the function body into the caller, unless it can prove the object's type. Each object also grows by one pointer. On x86-64, \`struct { int x; }\` is 4 bytes, and the same struct with one virtual function is 16. That is an 8-byte vptr, the 4-byte \`int\`, and 4 bytes of **padding**, unused bytes the compiler adds so the pointer in the next array element stays on an 8-byte boundary.

Slot numbers are fixed when the calling code is compiled. That matters for an SDK, as the ABI lesson shows.`,
      },
      {
        title: 'Virtual destructors',
        body: `\`delete p\` and \`std::unique_ptr<Base>\` both destroy the object through a \`Base*\`. If \`~Base()\` is not virtual, the behavior is **undefined**: the standard sets no rules for what happens. In practice only \`~Base()\` runs, so whatever \`Derived\` added is never destroyed.

\`\`\`cpp
#include <iostream>
#include <memory>
#include <vector>

struct Scanner {
    virtual bool detect() = 0;                      // pure virtual
    ~Scanner() { std::cout << "~Scanner\\n"; }       // BUG: not virtual
};

struct DefenderScanner : Scanner {
    std::vector<char> buffer = std::vector<char>(1 << 20);
    bool detect() override { return true; }
    ~DefenderScanner() { std::cout << "~DefenderScanner\\n"; }
};

int main() {
    std::unique_ptr<Scanner> s = std::make_unique<DefenderScanner>();
}
\`\`\`

With GCC 13 this prints only \`~Scanner\`, and the 1 MiB buffer leaks. \`= 0\` makes \`detect\` **pure virtual**, which makes \`Scanner\` **abstract**: it cannot be created on its own, like an abstract class in Dart or an interface in C#.

The C++ Core Guidelines rule C.35 says a base class destructor should be public and virtual, or protected and non-virtual. Protected means outside code cannot delete through the base pointer at all.

One case can mislead a test. A \`std::shared_ptr<Base>\` created by \`std::make_shared<Derived>()\` remembers the derived type and destroys it correctly. The same class still leaks through \`unique_ptr\` or \`delete\`.`,
      },
    ],
    example: {
      title: 'Reviewing a new check interface',
      steps: [
        `**Input.** The diff adds \`struct ProductCheck { virtual int Run() const = 0; };\` and \`struct FirewallCheck : ProductCheck\`, which owns a \`std::string\`. Checks live in a \`std::vector<std::unique_ptr<ProductCheck>>\`.`,
        `**Question.** Is a \`FirewallCheck\` ever destroyed through a \`ProductCheck*\`? Yes, every time the vector is cleared. So \`ProductCheck\` needs \`virtual ~ProductCheck() = default;\`.`,
        `**Test.** \`~FirewallCheck\` increments a counter. The test destroys a check through a \`unique_ptr<ProductCheck>\` and expects the counter to be 1. With GCC 13 it is 0 before the fix and 1 after.`,
        `**Lock it in.** Declare \`~FirewallCheck() override\`. If the base destructor ever loses \`virtual\`, the build fails with "marked 'override', but does not override".`,
      ],
      result: `One line in the base class fixes the leak, and \`override\` turns any later regression into a build error. A close alternative is making only \`~FirewallCheck()\` virtual. It fails because \`delete\` uses the destructor of the static type, \`ProductCheck\`, which is still non-virtual, so the vtable is never consulted.`,
    },
    agentMistake: `Agents write interface classes without a virtual destructor, or delete \`virtual ~Base() = default;\` during a cleanup because it looks empty. They also write overrides whose signature differs slightly:

\`\`\`cpp
struct ProductCheck {
    virtual int Run() const { return 0; }
    virtual ~ProductCheck() = default;
};

struct FirewallCheck : ProductCheck {
    int Run() { return 1; }   // missing const: a new function, not an override
};
// Through a ProductCheck*, Run() returns 0.
\`\`\`

GCC 13 with \`-Wall\` warns "'virtual int ProductCheck::Run() const' was hidden". In review, check that every base class with virtual functions has a public virtual or protected destructor, and that every overriding function says \`override\`.`,
    verify: `- **Warnings.** For GCC and Clang, add \`-Wnon-virtual-dtor\` to \`-Wall -Wextra\`. With GCC 13, \`-Wall -Wextra\` alone missed the \`unique_ptr<Scanner>\` program, because the \`delete\` happens inside a standard library header; \`-Wnon-virtual-dtor\` flagged the class. On MSVC, turn on the off-by-default warning C4265 with \`/w14265\`.
- **AddressSanitizer** reported \`new-delete-type-mismatch\` for the \`Scanner\` program. It allocated 32 bytes (a \`DefenderScanner\`) and freed 8 (the size of a \`Scanner\`).
- **Unit test** that counts destructor calls. It uses GoogleTest, the C++ test framework the testing module covers: \`TEST\` defines one test case, and \`EXPECT_EQ\` fails the test if its two values differ.

\`\`\`cpp
#include <gtest/gtest.h>
#include <memory>

static int destroyed = 0;

struct FirewallCheck : ProductCheck {
    int Run() const override { return 1; }
    ~FirewallCheck() override { ++destroyed; }
};

TEST(ProductCheck, DeletingThroughBaseRunsDerivedDestructor) {
    destroyed = 0;
    { std::unique_ptr<ProductCheck> p = std::make_unique<FirewallCheck>(); }
    EXPECT_EQ(destroyed, 1);
}
\`\`\``,
    misconception: {
      claim: `If \`Derived\` defines a method with the same name, a call through \`Base*\` reaches it, as in Dart.`,
      correction: `Only if \`Base\` declares that method \`virtual\`. Otherwise the compiler binds the call to \`Base\`'s version from the pointer type. Dart makes every method overridable; C++ makes you opt in, and writing \`override\` makes the compiler check that you did.`,
    },
    recap: [
      `A virtual call reads the object's hidden vptr, finds the slot in its class's vtable and calls that address. A non-virtual call is fixed at compile time from the pointer type.`,
      `A base class that is deleted through a base pointer needs a public virtual destructor. Without it, deletion is undefined behavior and in practice skips the derived destructor.`,
      `\`override\` and \`-Wnon-virtual-dtor\` turn both mistakes into compiler messages, and a destructor-counter test proves the fix.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `\`Base\` has a non-virtual \`name()\`, and \`Derived\` defines its own \`name()\`. For \`Base* p = new Derived; p->name();\`, which function runs, and when is that decided?`,
        answer: `\`Base::name\`, decided at compile time from the static type \`Base*\`. The nearest wrong answer is \`Derived::name\`, which would be right in Dart or Python, or in C++ if \`Base::name\` were virtual.`,
      },
      {
        kind: 'scenario',
        question: `An agent's diff adds \`class IEngine { public: virtual int Scan(const char* path) = 0; };\` and stores engines in \`std::unique_ptr<IEngine>\`. What do you ask it to change, and which test proves the change?`,
        answer: `Add \`virtual ~IEngine() = default;\`, because each \`unique_ptr<IEngine>\` destroys its engine through the base type. Prove it with a test where a derived engine's destructor increments a counter, and mark that destructor \`override\` so the build breaks if the base destructor loses \`virtual\`. The nearest wrong fix is making only the derived destructor virtual; \`delete\` still calls \`~IEngine()\` directly.`,
      },
      {
        kind: 'transfer',
        question: `You add one virtual function to a small struct that the SDK copies into shared memory for a C program to read. What changes in the struct, and why can the C side break?`,
        answer: `Each object now carries a hidden vptr, usually at offset 0, so on x86-64 the struct grows by at least 8 bytes (more if padding is added, as in the 4-to-16-byte example) and every field moves. The C program still uses the old size and offsets, so it reads the wrong bytes, and the copied vptr means nothing in another process. The nearest wrong idea is that the whole vtable is stored in each object; only the pointer is, and the table exists once per class.`,
      },
    ],
    sources: [
      { title: 'cppreference: virtual function specifier', url: 'https://en.cppreference.com/w/cpp/language/virtual' },
      { title: 'cppreference: Destructors', url: 'https://en.cppreference.com/w/cpp/language/destructor' },
      { title: 'C++ Core Guidelines C.35: base class destructors', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-dtor-virtual' },
    ],
  },

  'language-stl': {
    minutes: 30,
    problem: `An agent writes a function that removes duplicate file hashes from a scan report. It keeps a \`std::vector<std::string> seen\` and calls \`std::find\` on it for every file. On the 1,000-file test fixture it finishes instantly. On a customer machine with 200,000 files, the report stalls. The output is correct; the container choice makes the work grow with the square of the input size.`,
    sections: [
      {
        title: 'The four containers you will see most',
        body: `The **STL** (Standard Template Library) is the common name for the containers and algorithms in the C++ standard library. A **container** is an object that holds other objects. **Big-O** notation describes how work grows with the number of elements *n*: O(1) stays flat, O(log n) grows slowly, O(n) grows in step with *n*, and O(n²) grows with its square.

| Container | Structure | Find | Insert | Iteration order | Closest in Dart / Python |
|---|---|---|---|---|---|
| \`std::vector<T>\` | one contiguous array | O(n) scan; O(log n) if kept sorted | \`push_back\` amortized O(1); middle O(n) | insertion order | \`List\` / \`list\` |
| \`std::unordered_map<K, V>\` | hash table | average O(1), worst O(n) | average O(1), worst O(n) | unspecified | \`HashMap\` / \`dict\` |
| \`std::map<K, V>\` | balanced search tree | O(log n) | O(log n) | sorted by key | \`SplayTreeMap\` / none built in |
| \`std::set<T>\`, \`std::unordered_set<T>\` | tree or hash table, keys only | O(log n) / average O(1) | same as find | sorted / unspecified | \`Set\` / \`set\` |

**Amortized O(1)** means most \`push_back\` calls are cheap and the rare expensive one is spread over the others. When a vector is full, it allocates a bigger block (GCC's and Clang's libraries double the capacity; MSVC's grows it 1.5 times), moves every element and frees the old block. \`reserve(n)\` allocates once up front.

GCC, Clang and MSVC all implement \`std::map\` and \`std::set\` as a **red-black tree**, a binary tree that rebalances itself so its height stays close to log₂ n.`,
      },
      {
        title: 'How a hash table gets average O(1), and when it does not',
        body: `A **hash function** turns a key into a number, and the table uses that number to pick a **bucket**. A lookup hashes the key, goes to one bucket and compares only the few elements in it. Two things break the average:

- **Collisions.** If many keys land in one bucket, a lookup compares all of them. In the worst case every key collides, and lookup is O(n).
- **Rehashing.** When elements divided by buckets (the **load factor**) passes \`max_load_factor()\`, 1.0 by default, the table allocates more buckets and moves every element. That insert costs O(n), which still averages out to O(1) per insert. \`reserve(n)\` avoids it.

Iteration order in an unordered container depends on the hash function and bucket count, which differ between standard libraries. Python's \`dict\` and Dart's default \`Map\` keep insertion order; \`unordered_map\` makes no promise.

The fix for the duplicate filter answers "seen before?" with a hash set and keeps first-seen order in a vector:

\`\`\`cpp
#include <string>
#include <unordered_set>
#include <vector>

std::vector<std::string> Unique(const std::vector<std::string>& hashes) {
    std::unordered_set<std::string> seen;
    seen.reserve(hashes.size());
    std::vector<std::string> out;
    for (const auto& h : hashes) {
        if (seen.insert(h).second) {   // .second is true when h was new
            out.push_back(h);
        }
    }
    return out;
}
// Unique({"b", "a", "b", "c", "a"}) returns {"b", "a", "c"}
\`\`\`

This is O(n) on average. \`std::find\` in a loop compares each hash with every earlier one, about n²/2 comparisons, or roughly 20 billion for 200,000 unique hashes.`,
      },
      {
        title: 'Big-O is not the whole cost',
        body: `Big-O hides constant factors. A vector keeps its elements next to each other, so one memory read brings several into the CPU cache. In the common implementations, each element of a \`map\` or \`unordered_map\` is a separate heap allocation, so lookups jump around memory. For a few dozen elements, scanning a vector often beats hashing a string. Measure before swapping one for the other.

Choose by the question the code asks. "Item *i*" or "every item": \`vector\`. "Have I seen this key?" over many keys: \`unordered_set\` or \`unordered_map\`. "Keys in sorted order" or "everything between A and B": \`map\` or \`set\`.

One trap: \`m[key]\` on either map type inserts a default value when the key is missing. Use \`find\`, or \`contains\` in C++20, to look without inserting.`,
      },
    ],
    example: {
      title: 'Fixing the duplicate filter',
      steps: [
        `**Input.** 200,000 hashes. The report must list each hash once, in the order it was first seen. The agent's version scans a vector with \`std::find\` for every hash.`,
        `**Count the work.** For unique hashes the scan compares against 0, then 1, then 2 earlier entries, and so on, about n²/2 comparisons in total. Doubling the input multiplies the time by four.`,
        `**Decide.** "Seen before?" is a lookup over many keys, so use an \`unordered_set\`. "First-seen order" needs a sequence, so the output stays a \`vector\`. Reserve both.`,
        `**Observe.** Time both versions at 25,000, 50,000 and 100,000 inputs. The \`std::find\` version roughly quadruples at each step; the hash-set version roughly doubles, which is what O(n) looks like.`,
      ],
      result: `Same output, linear cost. A close alternative is \`std::sort\` followed by \`std::unique\`. It is O(n log n) and needs no hash set, but it reorders the hashes, so it fails the first-seen-order requirement. \`std::set\` fails the same requirement because it iterates in sorted order.`,
    },
    agentMistake: `The usual pattern is a linear search inside a loop over another collection:

\`\`\`cpp
for (const auto& file : files) {                        // n files
    if (std::find(allowList.begin(), allowList.end(),   // m entries, scanned each time
                  file.hash) != allowList.end()) {
        Skip(file);
    }
}
\`\`\`

That is O(n × m): fine for a 10-entry allow list, slow for a 100,000-entry one. In review, find every \`std::find\`, \`std::count\` or hand-written search inside a loop and ask how large each collection can get on a real endpoint. Also look for \`map[key]\` used as a lookup, and for tests that compare an \`unordered_map\`'s iteration order with a fixed string.`,
    verify: `- **Scaling test.** Time the function at n and 2n with \`std::chrono::steady_clock\`. O(n) roughly doubles, O(n log n) a little more than doubles, O(n²) roughly quadruples. Take the median of several runs, because single timings are noisy.
- **Correctness test.** Duplicates removed, first-seen order kept, empty input gives empty output.
- **Order-free assertions.** When code returns an unordered container, sort the result before comparing it, or compare it as a set.`,
    misconception: {
      claim: `\`unordered_map\` is always the fastest choice because its lookup is O(1).`,
      correction: `Its lookup is O(1) on average and O(n) in the worst case, and every lookup pays for hashing plus a jump to a separate heap node. For small collections a vector scan often wins, and only \`map\` gives sorted order and range queries.`,
    },
    recap: [
      `\`vector\`: contiguous, amortized O(1) \`push_back\`, O(n) search. \`map\`/\`set\`: sorted, O(log n). \`unordered_map\`/\`unordered_set\`: average O(1), worst O(n), no defined order.`,
      `A search inside a loop multiplies the two sizes. Use a hash set when the inner collection can grow large.`,
      `Prove complexity by timing n and 2n, and never let a test depend on an unordered container's iteration order.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `What does \`m[key]\` cost on a \`std::map\` with n entries, and what happens if \`key\` is not there?`,
        answer: `O(log n), because \`map\` is a balanced tree. If the key is missing, \`operator[]\` inserts it with a default value, so a "lookup" changes the map. The nearest wrong answer is O(1), the average for \`unordered_map\`. Use \`find\` or \`contains\` to look without inserting.`,
      },
      {
        kind: 'scenario',
        question: `The SDK checks each API call against about 10 supported product IDs. Separately, a scan checks each of 2 million file hashes against a known-bad list of 500,000 hashes. Which containers do you pick?`,
        answer: `For 10 product IDs, a \`vector\` or array with a linear scan is fine and often fastest; hashing gains nothing at that size. For the known-bad list, an \`unordered_set\` reserved to 500,000 entries makes each of the 2 million checks average O(1). A vector for both is the nearest wrong choice, because the hash check could then cost up to 2 million × 500,000 comparisons.`,
      },
      {
        kind: 'transfer',
        question: `A unit test fills an \`unordered_map\` with findings, iterates it to build a report string and compares the string with an expected value. It passes on Linux CI and fails on the Windows build. Why, and what is the fix?`,
        answer: `Iteration order of an unordered container is unspecified. It depends on the hash function and bucket count, which differ between GCC's standard library and MSVC's, so the same data comes out in a different order. Sort the entries before building the string, or use \`std::map\` if the report should be sorted. Suspecting a data race or a compiler bug is the nearest wrong diagnosis; the test is single-threaded and both libraries behave correctly.`,
      },
    ],
    sources: [
      { title: 'cppreference: Containers library', url: 'https://en.cppreference.com/w/cpp/container' },
      { title: 'cppreference: std::unordered_map', url: 'https://en.cppreference.com/w/cpp/container/unordered_map' },
      { title: 'cppreference: std::vector', url: 'https://en.cppreference.com/w/cpp/container/vector' },
    ],
  },

  'language-lambdas': {
    minutes: 25,
    problem: `An agent adds a progress callback to a scan. \`RunQuickScan()\` registers \`[&](int pct) { lastPct = pct; }\`, where \`lastPct\` is a local variable, and returns while the engine keeps scanning on a worker thread. Later the worker calls the callback and writes into a stack frame that no longer exists. Most runs look fine. Some crash far away from the real bug.`,
    sections: [
      {
        title: 'What a lambda is',
        body: `A **lambda** is a function written inline, like \`(x) => x + 1\` in Dart or \`lambda x: x + 1\` in Python. In C++ it starts with a **capture list** in square brackets: \`[captures](parameters) { body }\`. The capture list says which outside variables the body may use, and how.

The compiler turns each lambda into an unnamed class. Each captured variable becomes a data member, and the body becomes its \`operator()\`. The object created from that class is called a **closure**.

\`\`\`cpp
#include <iostream>

int main() {
    int limit = 10;
    auto tooBig = [limit](int n) { return n > limit; };   // copies limit (10)
    limit = 0;
    std::cout << tooBig(5) << '\\n';   // prints 0 (false): the copy still holds 10
}
\`\`\`

That lambda behaves like this hand-written class:

\`\`\`cpp
struct TooBig {
    int limit;
    bool operator()(int n) const { return n > limit; }
};
\`\`\``,
      },
      {
        title: 'Capture by value or by reference',
        body: `| Capture | Meaning |
|---|---|
| \`[x]\` | copy \`x\` when the lambda is created |
| \`[&x]\` | refer to the original \`x\` |
| \`[=]\` / \`[&]\` | copy / refer to every local variable the body uses |
| \`[p = std::move(p)]\` | move into a new member (an **init-capture**, C++14) |
| \`[this]\` | copy the \`this\` pointer, not the object |

Captured copies are \`const\` inside the body. Assigning to one fails to compile ("assignment of read-only variable") unless the lambda is marked \`mutable\`, and then the assignment changes only the lambda's own copy.

Dart and Python closures capture the variable itself, and the garbage collector keeps it alive as long as the closure exists. A C++ reference capture keeps nothing alive. The object still dies at the end of its own scope.

Inside a member function, \`[=]\` also captures \`this\` (deprecated since C++20). The lambda then holds a pointer to the object and dangles if the object is destroyed first, even though \`[=]\` looks like "copy everything".`,
      },
      {
        title: 'When a capture outlives what it refers to',
        body: `A reference capture is safe when every call to the lambda finishes before the referenced object is destroyed. Lambdas passed to \`std::sort\` or \`std::find_if\` meet that rule, because those functions call them only before returning. The rule fails when the lambda is returned, stored as a callback (for example in a \`std::function\`, a type that can hold any callable), run later by a timer, or run on another thread. A \`std::thread\` runs a function on a new thread; \`join()\` waits for it to finish, while \`detach()\` lets it keep running on its own after the creating code moves on. A **thread pool** is a fixed set of worker threads that run queued tasks whenever a thread is free. The concurrency module covers threads properly.

\`\`\`cpp
#include <functional>

std::function<int()> MakeCounter() {
    int count = 0;
    return [&count] { return ++count; };   // count dies when MakeCounter returns
}
// Fix: return [count]() mutable { return ++count; };
\`\`\`

Built with AddressSanitizer, calling the returned counter reports (abridged; g++ 13 on Ubuntu checks this by default, and elsewhere you may need \`ASAN_OPTIONS=detect_stack_use_after_return=1\`):

\`\`\`
ERROR: AddressSanitizer: stack-use-after-return on address 0x7f3cc10000b0
READ of size 4 at 0x7f3cc10000b0 thread T0
    #0 0x55b32c0ab374 in operator() lam.cpp:5
\`\`\`

When a callback must share live state with its creator, capture a \`std::shared_ptr\` by value, so the state lives as long as the last copy of the lambda. If another thread touches that state, it still needs an atomic or a mutex.`,
      },
    ],
    example: {
      title: 'Fixing the progress callback',
      steps: [
        `**Input.** \`RunQuickScan()\` has a local \`int lastPct\` and registers \`[&](int pct) { lastPct = pct; }\`. The engine stores the callback and calls it from a worker thread. \`RunQuickScan()\` returns as soon as the scan starts.`,
        `**Ask when it runs.** The callback runs after \`RunQuickScan()\` has returned, when \`lastPct\` is gone. So \`[&]\` hands the worker a dangling reference.`,
        `**Decide.** Give the state an owner both sides share: \`auto progress = std::make_shared<std::atomic<int>>(0);\` and register \`[progress](int pct) { progress->store(pct); }\`. The caller keeps its own copy of \`progress\` to read from. (An atomic integer can be written by one thread and read by another safely; the concurrency module explains why.)`,
        `**Observe.** A test lets the registering function return, then has the worker report progress. Under AddressSanitizer with use-after-return checking on, the old code reports \`stack-use-after-return\` and the new code runs clean.`,
      ],
      result: `The lambda now owns a share of the state it writes, so its lifetime no longer depends on a stack frame. A close alternative is changing \`[&]\` to \`[=]\`. That does not compile, because \`lastPct\` becomes a read-only copy. Adding \`mutable\` makes it compile, but then the callback updates its private copy and the caller never sees any progress.`,
    },
    agentMistake: `Agents reach for \`[&]\` because it always compiles. The dangerous cases are the ones where the lambda leaves the current scope:

\`\`\`cpp
void Engine::StartScan(const std::string& root) {
    std::string path = Normalize(root);
    std::thread([&] { Scan(path); }).detach();   // path, and this, may be gone first
}
\`\`\`

\`path\` is destroyed when \`StartScan\` returns, and \`[&]\` also captured \`this\` to call \`Scan\`, so the thread can outlive the \`Engine\` too. In review, ask of every lambda where it is stored and who calls it. If it is stored, returned, detached or sent to another thread, each reference capture needs a stated reason why the object outlives the lambda. Otherwise capture by value (\`[path]\`) and give the thread an owner that joins it.`,
    verify: `- Run tests built with AddressSanitizer, with use-after-return checking on (the default for g++ 13 on Ubuntu; otherwise set \`ASAN_OPTIONS=detect_stack_use_after_return=1\`), so a dangling reference to a local is reported instead of quietly reading stale memory. Use GCC or Clang on Linux, macOS or WSL.
- Write a test that calls the stored callback after the creating scope has ended. That is the moment the bug needs, so make it happen on purpose.
- For lambdas that run on threads, add ThreadSanitizer. A reference capture of a local that the creating thread keeps changing, such as a loop counter, shows up as a data race.`,
    misconception: {
      claim: `A C++ lambda keeps its captured variables alive, like a Dart or Python closure.`,
      correction: `Only captured copies belong to the lambda. A reference capture is a plain reference, and the original still dies at the end of its scope. Dart and Python rely on a garbage collector to extend lifetimes; C++ has none, so the capture list is where you choose ownership.`,
    },
    recap: [
      `\`[x]\` copies when the lambda is created; \`[&x]\` refers to the original, which must outlive every call.`,
      `Reference captures are fine for lambdas used immediately, as with algorithms, and dangerous for lambdas that are stored, returned, detached or run on another thread.`,
      `\`[=]\` in a member function captures \`this\`, so it can dangle too. Use \`shared_ptr\` or init-captures when the lambda must own its data.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `\`int x = 1; auto f = [x] { return x; }; x = 2;\` What does \`f()\` return?`,
        answer: `1. \`[x]\` copied the value when the lambda was created, and later changes to \`x\` do not reach the copy. The nearest wrong answer is 2, which \`[&x]\` would return.`,
      },
      {
        kind: 'scenario',
        question: `An agent writes \`pool.Post([&] { Report(result); });\` in a function where \`result\` is a local variable, and the function returns right after posting. Is it safe, and what do you change?`,
        answer: `It is unsafe, because the pool may run the task after the function has returned, when \`result\` no longer exists. Move it into the lambda: \`[r = std::move(result)] { Report(r); }\`. If \`Report\` is a member function, the lambda also captures \`this\`, so the object must outlive the task too. Waiting for the task before returning would also be safe, but then posting it to a pool gains nothing.`,
      },
      {
        kind: 'transfer',
        question: `A teammate proposes "never use \`[&]\`". Give a case where it is the right choice, and state the rule that separates safe from unsafe uses.`,
        answer: `\`std::sort(ids.begin(), ids.end(), [&](int a, int b) { return weights[a] < weights[b]; });\`, where \`weights\` is a large local vector, is safe and avoids copying it, because \`std::sort\` calls the lambda only before it returns. The rule is about lifetimes. A reference capture is safe when the lambda's last call happens before the referenced object is destroyed. A blanket ban is the nearest wrong rule; it adds needless copies and still misses \`[=]\` capturing \`this\`.`,
      },
    ],
    sources: [
      { title: 'cppreference: Lambda expressions', url: 'https://en.cppreference.com/w/cpp/language/lambda' },
      { title: 'C++ Core Guidelines F.53: capture by value for non-local lambdas', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rf-value-capture' },
      { title: 'Clang: AddressSanitizer', url: 'https://clang.llvm.org/docs/AddressSanitizer.html' },
    ],
  },

  'language-templates': {
    minutes: 25,
    problem: `An agent adds \`std::sort(findings.begin(), findings.end());\` to the report code. The build fails with 78 lines of output that start in \`predefined_ops.h\`, a file you have never opened. The agent's next attempt adds casts and an extra \`#include\`, and the error stays. You need to find, in about a minute, which line of your own code caused it and what the type is missing.`,
    sections: [
      {
        title: 'A template is a blueprint',
        body: `A **template** is code with a type left as a parameter. The compiler generates a real function or class for each type you use it with. That step is called **instantiation**.

\`\`\`cpp
#include <vector>

template <typename T>
T Largest(const std::vector<T>& items) {
    T best = items.at(0);
    for (const T& x : items) {
        if (best < x) best = x;
    }
    return best;
}
// Largest(std::vector<int>{3, 9, 4}) creates Largest<int> and returns 9.
\`\`\`

The compiler worked out \`T = int\` from the argument; that is **template argument deduction**. \`std::vector<T>\` is a **class template**, and \`std::vector<int>\` is one instantiation of it. In C++20, a function with an \`auto\` parameter, such as \`void Log(auto value)\`, is also a template.

The body silently requires two things of \`T\`: it must be copyable and support \`<\`. The signature says neither. Dart and C# check a generic body once, against declared bounds such as \`T extends Comparable\`. A classic C++ template is checked only when instantiated with a real type, so a missing operation is discovered deep inside the template, often in a standard library header.

The compiler needs the body for every instantiation, so templates live in headers. For an SDK, that means template code in a public header is compiled into the customer's program by the customer's compiler.`,
      },
      {
        title: 'Reading the error from inside a template',
        body: `This is the real start of GCC 13's output for sorting a struct that has no \`<\` (abridged):

\`\`\`
In file included from /usr/include/c++/13/bits/stl_algobase.h:71,
                 from /usr/include/c++/13/algorithm:60,
                 from sortf.cpp:1:
/usr/include/c++/13/bits/predefined_ops.h: In instantiation of 'constexpr bool __gnu_cxx::__ops::_Iter_less_iter::operator()(_Iterator1, _Iterator2) const [with _Iterator1 = __gnu_cxx::__normal_iterator<Finding*, std::vector<Finding> >; ...]':
/usr/include/c++/13/bits/stl_algo.h:1819:14:   required from 'void std::__insertion_sort(...)'
   ... three more "required from" lines inside stl_algo.h ...
sortf.cpp:11:14:   required from here
/usr/include/c++/13/bits/predefined_ops.h:45:23: error: no match for 'operator<' (operand types are 'Finding' and 'Finding')
   45 |       { return *__it1 < *__it2; }
\`\`\`

Read it in this order:

1. **The first \`error:\` line** says what failed: no \`operator<\` for two \`Finding\` objects.
2. **The "required from here" line** points into your file. It is the bottom of the **instantiation stack**, the chain of templates that led to the error. Here it is \`sortf.cpp:11\`, the \`std::sort\` call.
3. **The \`[with ... = ...]\` text** names the types. \`Finding*\` tells you the elements are \`Finding\`.
4. **Ask which requirement the type does not meet.** \`std::sort\`, \`std::map\` and \`std::set\` need \`<\` or a comparator you pass. \`std::unordered_map\` and \`std::unordered_set\` need \`std::hash<T>\` and \`==\`. Algorithms also have requirements on the iterators they receive, so the missing operation may belong to the iterator type instead of the element type.

The full output repeats this error three times, once for each place inside \`std::sort\` that compares elements, so one fix removes all three. Clang phrases the chain as "in instantiation of ... requested here", and MSVC as "see reference to function template instantiation". The reading order is the same.`,
      },
      {
        title: 'Concepts move the error to your line (C++20)',
        body: `A **concept** is a named requirement on a type, checked where the template is called. \`std::totally_ordered<T>\` requires \`<\`, \`>\`, \`<=\`, \`>=\`, \`==\` and \`!=\`:

\`\`\`cpp
#include <concepts>
#include <vector>

template <std::totally_ordered T>
T Largest(const std::vector<T>& items);
\`\`\`

Calling it with a \`std::vector<Finding>\` now fails at the call. GCC 13 says (abridged):

\`\`\`
concept.cpp:23:12: error: no matching function for call to 'Largest(std::vector<Finding>&)'
concept.cpp:6:3: note: constraints not satisfied
/usr/include/c++/13/concepts:296:17: note: the required expression '(__t == __u)' is invalid
\`\`\`

It names \`==\` first because \`totally_ordered\` includes equality. Before C++20, a \`static_assert\` inside the template gives a similar early check. It is a condition the compiler evaluates, and it fails the build with your message when the condition is false. At your level, the skill is reading these errors, and asking an agent for a constraint when a template's errors are hard to read.`,
      },
    ],
    example: {
      title: 'Fixing the sort error',
      steps: [
        `**Input.** \`struct Finding { std::string path; int severity; };\` and \`std::sort(findings.begin(), findings.end());\` on line 11 of \`report.cpp\`. The build prints 78 lines.`,
        `**Read.** The first \`error:\` line says "no match for 'operator<' (operand types are 'Finding' and 'Finding')". "Required from here" points to line 11. So \`std::sort\` does not know how to order two findings.`,
        `**Decide.** The report wants the most severe findings first. State exactly that with a comparator at the call: \`std::sort(findings.begin(), findings.end(), [](const Finding& a, const Finding& b) { return a.severity > b.severity; });\``,
        `**Observe.** It compiles, and a test with severities 2, 5, 1 expects the order 5, 2, 1.`,
      ],
      result: `The error named one missing operation, and the fix supplies that operation where it is used. A close alternative is a global \`operator<\` comparing only \`severity\`. It compiles, but \`<\` now means "less severe" everywhere. A later \`std::set<Finding>\` treats two findings as the same element when neither is less than the other, so two different files with equal severity collapse into one entry, and a finding disappears from the report.`,
    },
    agentMistake: `Faced with a long template error, agents tend to guess. They add casts or includes, switch the container, or wrap the call in another template, then rebuild and see. Each guess can create a new error further from the cause. A worse "fix" makes the error vanish by changing meaning, like the severity-only \`operator<\` above.

In review, ask for three facts before accepting a fix: the first \`error:\` line, the line in our code from the instantiation stack, and the type the template received. Then check that the change supplies the missing operation for that type and changes nothing else.`,
    verify: `- Reproduce the error in a small file on Compiler Explorer (https://godbolt.org) and compile it with GCC, Clang and MSVC side by side. One of them often states the problem more plainly.
- Add \`-ftemplate-backtrace-limit=0\` (GCC and Clang) when the instantiation stack is cut short and your own line is missing.
- Turn a type requirement into a compile-time test, which fails the build as soon as the type stops meeting it:

\`\`\`cpp
#include <concepts>
#include "finding.h"

static_assert(std::copyable<Finding>);
static_assert(std::equality_comparable<Finding>, "Finding needs == for unordered_set");
\`\`\``,
    misconception: {
      claim: `The bug is in the standard library, because that is where the error points.`,
      correction: `The error is reported where the failing operation is written, inside the library template. The cause is almost always the type or arguments you passed. Follow the instantiation stack back to your own file.`,
    },
    recap: [
      `A template is instantiated per type, and its requirements on that type are checked only then, so errors surface inside library headers.`,
      `Read the first \`error:\`, then the "required from here" line in your code, then the \`[with ... = ...]\` types, then ask which operation the type lacks.`,
      `C++20 concepts and \`static_assert\` move the check to the call and can serve as compile-time tests.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `In a GCC template error, which line shows where your own code triggered the problem?`,
        answer: `The "required from here" line at the bottom of the instantiation stack, which points into your file. The first \`error:\` line says what failed, but its location is usually inside the library header. Editing at that header location is the nearest wrong move.`,
      },
      {
        kind: 'scenario',
        question: `\`std::unordered_set<Finding> seen;\` fails with "use of deleted function 'std::hash<Finding>::hash()'" among other errors. What is missing, and is switching to \`std::set<Finding>\` a fix?`,
        answer: `An unordered set needs a hash for its element type and \`==\` to compare elements. \`Finding\` has neither, so \`std::hash<Finding>\` is unusable and GCC reports its constructor as deleted. Provide a hasher, for example one combining the hashes of \`path\` and \`severity\`, plus an \`operator==\`. Switching to \`std::set<Finding>\` is the nearest wrong fix, because a set needs \`operator<\`, which \`Finding\` also lacks, so it only produces a different error.`,
      },
      {
        kind: 'transfer',
        question: `\`std::sort(values.begin(), values.end());\` on a \`std::list<int>\` fails with "no match for 'operator-' (operand types are 'std::_List_iterator<int>' and 'std::_List_iterator<int>')". \`int\` supports \`<\`. Which requirement fails?`,
        answer: `\`std::sort\` needs **random-access iterators**: positions you can subtract and jump between, as in \`last - first\`. A list's iterators only move one node at a time, so the subtraction inside \`sort\` does not exist. Use \`values.sort()\`, the list's own member function. Adding an \`operator<\` is the nearest wrong idea; the iterator type failed, not the element type.`,
      },
    ],
    sources: [
      { title: 'cppreference: Templates', url: 'https://en.cppreference.com/w/cpp/language/templates' },
      { title: 'cppreference: Constraints and concepts', url: 'https://en.cppreference.com/w/cpp/language/constraints' },
      { title: 'cppreference: std::sort', url: 'https://en.cppreference.com/w/cpp/algorithm/sort' },
    ],
  },

  'language-libraries': {
    minutes: 30,
    problem: `A vendor builds your SDK into their VPN client. On their test machines it works. On a customer's PC the client refuses to start with "The code execution cannot proceed because scanner.dll was not found." The vendor asks whether they should link the SDK statically instead. To answer, you need to know what each kind of library is and what the operating system does when the app starts.`,
    sections: [
      {
        title: 'Static and dynamic libraries',
        body: `A **library** is compiled code packaged for other programs. As the build lesson showed, the compiler turns each \`.cpp\` file into an **object file**, and the **linker** joins object files into an executable.

- A **static library** (\`.lib\` with MSVC, \`.a\` on Linux and macOS) is an archive of object files. The linker copies the parts the app uses into the executable. At run time there is no separate file.
- A **dynamic library**, also called a **shared library** (\`.dll\` on Windows, \`.so\` on Linux, \`.dylib\` on macOS), is a separate file that the operating system loads into the process at start-up or later on request. Several processes can share one copy of its code in memory.

On Windows a DLL usually comes with an **import library**, also a \`.lib\` file. It holds no code, only the names the DLL exports, so the linker can record "this app needs \`scanner_scan_file\` from \`scanner.dll\`".

| | Static (\`.lib\`/\`.a\`) | Dynamic (\`.dll\`/\`.so\`/\`.dylib\`) |
|---|---|---|
| Code bound | at link time, into the app | at load time or later |
| Shipped to users | only the app | the app plus the library file |
| An SDK fix reaches users | after the vendor relinks and re-ships | by replacing the library file, if the ABI is unchanged |
| Build settings must match | yes: a compatible compiler version, MSVC runtime \`/MD\` or \`/MT\`, Debug or Release | only across the public interface |

On MSVC, linking objects built with \`/MD\` and \`/MT\`, or Debug and Release, fails with \`LNK2038: mismatch detected\`. Compiler versions matter too. MSVC 2015 to 2022 can mix static libraries only when the app's toolset is at least as new as the one that built the library. That is one reason SDKs shipped as static libraries often come in several variants.`,
      },
      {
        title: 'What happens when an app loads a DLL or .so',
        body: `1. **Link time.** The linker writes the library's name and the names of the functions used into the executable.
2. **Start.** The operating system's **loader** searches for each listed library. Windows searches the app's own folder, system folders and others in a documented order. Linux's dynamic linker \`ld.so\` checks the \`LD_LIBRARY_PATH\` environment variable and search paths stored in the executable (an **RPATH** is searched before \`LD_LIBRARY_PATH\`, a **RUNPATH** after it), then system directories.
3. **Map and resolve.** The loader maps the file into the process's memory, so its code and data appear at addresses the process can use, and fills a table of addresses so each imported call reaches the right code (the **import address table** on Windows; the **global offset table** and **procedure linkage table**, GOT and PLT, on Linux, often filled on the first call).
4. **Initialize.** It runs the library's start-up code, such as constructors of global objects, and on Windows the DLL's \`DllMain\` function.
5. **Fail.** A missing file stops the process before \`main\` runs. Linux prints \`error while loading shared libraries: libscanner.so.2: cannot open shared object file: No such file or directory\`. A missing function gives "entry point not found" on Windows or \`undefined symbol\` on Linux.

An app can also load a library while running, with \`LoadLibrary\`/\`GetProcAddress\` on Windows or \`dlopen\`/\`dlsym\` on Linux and macOS, and handle a missing file gracefully. Plugins work this way, and so does Dart FFI's \`DynamicLibrary.open\`.

The search order matters for security. If a program loads a DLL by bare name and an attacker can write to a folder searched earlier, the attacker's DLL runs inside the program. This is **DLL search-order hijacking**, and endpoint security products are a common target.`,
      },
      {
        title: 'Exporting functions from the SDK',
        body: `On Linux, GCC and Clang export every non-\`static\` function from a \`.so\` unless you build with \`-fvisibility=hidden\`. On Windows, nothing is exported unless you mark it. The usual header macro:

\`\`\`cpp
// scanner_api.h
#if defined(_WIN32)
  #if defined(SCANNER_BUILDING_DLL)
    #define SCANNER_API __declspec(dllexport)   // building the DLL
  #else
    #define SCANNER_API __declspec(dllimport)   // using the DLL
  #endif
#else
  #define SCANNER_API __attribute__((visibility("default")))
#endif

extern "C" SCANNER_API int scanner_version(void);
\`\`\`

\`extern "C"\` turns off C++ **name mangling**, the compiler's encoding of namespaces and parameter types into the symbol name: \`int scanner::version()\` becomes \`_ZN7scanner7versionEv\` with GCC and \`?version@scanner@@YAHXZ\` with MSVC. A plain C name can be found by any compiler, and by C#, Python \`ctypes\` or Dart FFI. In CMake, the same sources become either kind with \`add_library(scanner STATIC ...)\` or \`add_library(scanner SHARED ...)\`.`,
      },
    ],
    example: {
      title: 'Answering the vendor',
      steps: [
        `**Inputs.** The vendor uses an older MSVC version than you and the static runtime (\`/MT\`), and wants SDK security fixes without rebuilding their product each time.`,
        `**Decide.** A static library would have to be built with a toolset no newer than theirs and with \`/MT\`, and every fix would need them to relink and re-ship. A DLL with a C interface (\`extern "C"\` functions and plain types) avoids both, as long as you keep its ABI stable.`,
        `**Diagnose the start-up failure.** \`dumpbin /dependents vpnclient.exe\` lists \`scanner.dll\`, and the installer had put the DLL in a folder outside the search path. Installing it next to \`vpnclient.exe\` makes the client start.`,
      ],
      result: `The vendor ships \`scanner.dll\` in its own application folder, and later fixes are a file replacement. A close alternative is copying \`scanner.dll\` into \`C:\\Windows\\System32\` or adding its folder to \`PATH\`. The client starts, but every product on the machine now shares one copy, another vendor's installer can overwrite it with an incompatible version, and a user-writable folder on \`PATH\` invites search-order hijacking.`,
    },
    agentMistake: `A cross-platform SDK sets a specific trap. The agent adds a public function and forgets \`SCANNER_API\`:

\`\`\`cpp
// scanner_api.h
extern "C" SCANNER_API int scanner_version(void);
extern "C" int scanner_reset(void);   // new, no export macro
\`\`\`

Linux CI passes, because GCC exports every function by default. Every Windows consumer then fails to link with \`LNK2019: unresolved external symbol scanner_reset\`. A related slip is switching \`add_library(scanner STATIC ...)\` to \`SHARED\` with no export macros at all: MSVC builds a DLL that exports nothing and writes no import library, so consumers fail with \`LNK1104: cannot open file 'scanner.lib'\`. In review, check every new public declaration for the export macro, and build the Linux library with \`-fvisibility=hidden\` so Linux catches the same mistake.`,
    verify: `- **What a library exports:** \`dumpbin /exports scanner.dll\` (MSVC tools), \`nm -D --defined-only libscanner.so\` (Linux), \`nm -gU libscanner.dylib\` (macOS).
- **What an app needs at start-up:** \`dumpbin /dependents app.exe\`, \`ldd ./app\` (Linux), \`otool -L app\` (macOS).
- **Consumer smoke test in CI.** On every OS, install the SDK package as a vendor receives it, build a tiny separate app against only the installed headers and libraries, and run it. It catches missing exports, files missing from the package and wrong search paths, which the SDK's own tests miss because they link the build tree directly.
- **Export list diff.** Save the export list of the last release and fail CI when a symbol disappears.`,
    misconception: {
      claim: `A \`.lib\` file is always a static library.`,
      correction: `On Windows, a \`.lib\` is either a static library with real code or an import library with only the names a DLL exports. If the app needs a \`.dll\` at run time, the \`.lib\` it linked was an import library.`,
    },
    recap: [
      `A static library is copied into the app at link time. A dynamic library is a separate file that the loader finds, maps and connects at start-up or on request.`,
      `Windows exports a function only when it is marked \`__declspec(dllexport)\`; Linux exports everything unless you hide it, so test exports on both.`,
      `Shipping a DLL lets fixes reach vendors without relinking, which is why the SDK's ABI must stay stable across versions.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `The SDK ships as a static library. Which SDK file must be present on the customer's PC when the vendor's app runs?`,
        answer: `None. The linker copied the SDK's code into the vendor's executable. The nearest wrong answer is the \`.lib\` or \`.a\` file, which is needed only at link time on the vendor's build machine.`,
      },
      {
        kind: 'scenario',
        question: `A security fix in the SDK must reach 50 vendor products within a week, and most vendors cannot rebuild that fast. Which delivery form helps, and what condition must the fix meet?`,
        answer: `A dynamic library, because vendors or their updaters can replace \`scanner.dll\` or \`libscanner.so\` without relinking. That works only if the new library keeps the old ABI, meaning the same exported names, struct layouts and function signatures. A static library is the nearest wrong choice, because every vendor would have to relink and re-ship.`,
      },
      {
        kind: 'transfer',
        question: `Linux CI is green. The Windows consumer build fails with "unresolved external symbol scanner_reset" after an agent added that function. Why only Windows, and how do you make Linux catch it next time?`,
        answer: `The declaration lacks \`SCANNER_API\`, so MSVC never exported it, while GCC on Linux exports every function by default. Add the macro, and build the Linux library with \`-fvisibility=hidden\` so only marked functions are exported there too; the Linux consumer test then fails the same way. Blaming the MSVC linker or the CMake file is the nearest wrong diagnosis.`,
      },
    ],
    sources: [
      { title: 'Microsoft Learn: Create C/C++ DLLs in Visual Studio', url: 'https://learn.microsoft.com/en-us/cpp/build/dlls-in-visual-cpp' },
      { title: 'Microsoft Learn: Dynamic-link library search order', url: 'https://learn.microsoft.com/en-us/windows/win32/dlls/dynamic-link-library-search-order' },
      { title: 'CMake: add_library', url: 'https://cmake.org/cmake/help/latest/command/add_library.html' },
    ],
  },

  'language-abi': {
    minutes: 35,
    problem: `An agent is asked to tidy the SDK's public header. It inserts a new \`count\` field next to \`version\` in \`struct Status { int version; int flags; }\`, because the two "belong together". The SDK's own tests pass. After the release, a vendor app built against the old header loads the new DLL and reads wrong flag values. Nothing crashed and nothing failed to compile, yet the binary contract between the two programs changed.`,
    sections: [
      {
        title: 'API and ABI',
        body: `The **API** (application programming interface) is the source-level contract: names, types and signatures that code compiles against. The **ABI** (application binary interface) is the machine-level contract between two separately built binaries: struct sizes, field **offsets** (a field's byte position from the start of the struct), how arguments are passed, symbol names, vtable slot order and how exceptions travel.

An SDK shipped as a DLL is **backward compatible** when an app built against version 1 still works with version 2 without being rebuilt. That needs ABI compatibility, and a successful compile proves nothing about it, because the old app is never compiled again.

| Change to a public header | Source still compiles? | Old binaries still work? |
|---|---|---|
| Add a new \`extern "C"\` function | yes | yes |
| Rename a struct field | no | yes (layout unchanged) |
| Insert a field in the middle of a struct | yes | **no** |
| Append a field to a struct the app allocates | yes | **no**, unless the struct carries its version or size |
| Add a virtual function to an exported class | yes | **no**, in general |
| Change a parameter type of a C++ function | usually | **no**, the mangled name changes |
| Renumber an enum value or \`#define\` constant | yes | **no**, the old value is compiled into the app |`,
      },
      {
        title: 'Struct layout is baked into the app',
        body: `When the app reads \`s.flags\`, the compiler emits "read 4 bytes at offset 4 from the start of \`s\`", and that number stays in the app's machine code.

\`\`\`cpp
#include <cstddef>   // offsetof

struct StatusV1 {   // SDK 1.0
    int version;    // offset 0
    int flags;      // offset 4
};                  // size 8

struct StatusV2 {   // SDK 2.0 after the "tidy-up"
    int version;    // offset 0
    int count;      // offset 4 (inserted)
    int flags;      // offset 8 (moved)
};                  // size 12

static_assert(sizeof(StatusV1) == 8 && offsetof(StatusV1, flags) == 4);
static_assert(sizeof(StatusV2) == 12 && offsetof(StatusV2, flags) == 8);
\`\`\`

These numbers assume a 4-byte \`int\`, as on mainstream Windows, Linux and macOS targets.

Suppose the app calls \`scanner_get_status(&s)\` with an 8-byte \`Status\` on its stack. The 2.0 DLL writes 12 bytes, so 4 bytes land past the end of the app's struct, on whatever the app keeps there. The app then reads offset 4 and gets \`count\`, believing it is \`flags\`. This is undefined behavior with no guaranteed crash to warn you.

Three patterns let a layout evolve:

- **Append only.** Add new fields at the end; never reorder or remove.
- **Version or size first.** The caller sets \`s.version = 1\` (or \`s.size = sizeof(s)\`) before the call, and the library writes only the fields that version has. Windows APIs do this widely, for example \`STARTUPINFO.cb\`. It works only if the library checks the field.
- **Opaque handle.** The header declares \`typedef struct scanner_status scanner_status;\` with no fields, plus accessors such as \`scanner_status_flags(const scanner_status*)\`. The layout stays inside the DLL and can change freely. In C++ this idea is called **pimpl** (pointer to implementation).`,
      },
      {
        title: 'Classes, virtual functions and standard types at the boundary',
        body: `- **Virtual functions.** A virtual call means "call slot *n* of the vtable", with *n* fixed when the app was compiled. Insert \`Pause()\` between \`Start()\` and \`Stop()\`, and an old app calling \`Stop()\` runs \`Pause()\`. Even appending at the end breaks apps that derive from the class, because their own vtables have no slot for the new function.
- **Data members.** Adding a member changes \`sizeof\`, so an app that creates the object on its stack or with \`new\` allocates too few bytes.
- **Standard library types.** The layouts of \`std::string\` and \`std::vector\` depend on the standard library and its settings. MSVC's Debug and Release layouts differ, and GCC 5 changed the layout of \`std::string\`. Passing them across a DLL boundary ties every vendor to your exact toolchain.

This is why many SDKs expose a **C interface**: \`extern "C"\` functions, plain structs with fixed-width fields such as \`int32_t\` (exactly 32 bits on every platform), opaque handles and error codes. A thin C++ wrapper can sit on top in a header and compile into the vendor's own app.`,
      },
    ],
    example: {
      title: 'Reviewing the "tidy-up"',
      steps: [
        `**Input.** The diff changes \`include/scanner/status.h\` from \`{ int version; int flags; }\` to \`{ int version; int count; int flags; }\`. SDK 1.0 shipped as a DLL with the old header.`,
        `**Check.** The file is under \`include/\`, so it is public. \`flags\` moves from offset 4 to 8, and \`sizeof\` grows from 8 to 12. Old apps keep the old numbers, so the change breaks them.`,
        `**Decide.** Append \`count\` after \`flags\`, and have the DLL write \`count\` only when the caller's \`version\` is 2 or higher.`,
        `**Observe.** A layout test that froze the 1.0 layout fails to compile on the original diff with "static assertion failed" and passes on the fix. An old-consumer test, an app built against the 1.0 header and run against the new DLL, reads the right \`flags\`.`,
      ],
      result: `Old apps still find \`flags\` at offset 4 and receive only the 8 bytes they allocated. A close alternative is appending \`count\` without the version check. The old offsets survive, but the DLL still writes 12 bytes into an old app's 8-byte struct and overwrites whatever lies after it.`,
    },
    agentMistake: `Asked to "clean up" a public header, an agent may sort or group fields, change \`int flags\` to \`bool deepScan\` because it reads better, insert a virtual function where it fits logically, or renumber an enum:

\`\`\`diff
 struct Status {
     int version;
+    int count;                       // "grouped with version"
     int flags;
 };

 enum scanner_result {
     SCANNER_OK = 0,
-    SCANNER_E_ACCESS_DENIED = 5,
+    SCANNER_E_ACCESS_DENIED = 2,     // "make the values sequential"
 };
\`\`\`

Each of these compiles and passes the SDK's own tests, because those tests are rebuilt with the new header. In review, treat any change under the public include directory as an ABI change until shown otherwise, and expect the layout test and export list to change only on purpose.`,
    verify: `- **Freeze the layout in a test**, compiled in CI on every platform you ship. Use fixed-width types in public structs so the numbers match everywhere; \`long\` is 4 bytes on 64-bit Windows and 8 on 64-bit Linux.

\`\`\`cpp
#include <cstddef>
#include "scanner/status.h"

// Layout of Status as shipped in SDK 1.0. Never edit these numbers.
static_assert(offsetof(Status, version) == 0);
static_assert(offsetof(Status, flags) == 4);
static_assert(sizeof(Status) >= 8);
\`\`\`

- **Old-consumer test.** Keep a small app built against the previous release's header and run it against the new library in CI.
- **ABI diff tools on Linux.** libabigail's \`abidiff old/libscanner.so new/libscanner.so\` compares two shared libraries using their debug information and reports changed types, sizes and removed symbols. abi-compliance-checker, with abi-dumper, produces a similar report. Both are built around ELF, the binary file format of Linux. On Windows, rely on the layout test, the old-consumer test and a diff of \`dumpbin /exports\`.`,
    misconception: {
      claim: `If the SDK still compiles and its tests pass, the new version is compatible.`,
      correction: `Compiling checks the API against the new header. Vendor apps were compiled against the old header and are not rebuilt, so they keep the old sizes, offsets, vtable slots and constant values. Only a test that runs an old binary, or freezes the old layout, checks the ABI.`,
    },
    recap: [
      `The ABI is the binary contract: sizes, offsets, vtable slots, symbol names and constant values compiled into the vendor's app.`,
      `Inserting or reordering fields, adding virtual functions and renumbering constants break old apps silently. Append-only structs, version or size fields and opaque handles keep them working.`,
      `Prove it with \`static_assert\` on \`sizeof\` and \`offsetof\`, an old-consumer test, and \`abidiff\` on Linux.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `SDK 1.0 has \`struct Status { int version; int flags; }\`. SDK 2.0 inserts \`int count\` between the two fields. An app built against 1.0 reads \`s.flags\` after calling the 2.0 DLL. Which value does it get?`,
        answer: `The value at offset 4, which in 2.0 is \`count\`; the app's machine code still says "flags is at offset 4". The nearest wrong answer is "a compile or load error". Nothing is recompiled or checked, so the wrong value arrives silently.`,
      },
      {
        kind: 'scenario',
        question: `Product wants a timeout in \`ScanOptions { int32_t version; int32_t flags; }\` without breaking 1.0 apps. Give a safe design and explain why 1.0 apps keep working.`,
        answer: `Append \`int32_t timeout_ms\` after \`flags\`, define layout version 2, and make the DLL read \`timeout_ms\` only when \`version >= 2\`, using a default otherwise. Old apps pass version 1 and an 8-byte struct, so the DLL never reads past it. An opaque options handle with \`scanner_options_set_timeout()\` is equally safe. The nearest wrong design inserts the field before \`flags\` and bumps \`version\`. Unless the DLL keeps and checks the old layout, it reads old apps' \`flags\` from the wrong offset.`,
      },
      {
        kind: 'transfer',
        question: `An exported interface is \`struct IScanner { virtual int Start() = 0; virtual int Stop() = 0; };\`. An agent inserts \`virtual int Pause() = 0;\` between them. An old app calls \`Stop()\` on an object from the new DLL. What runs, and how do you add \`Pause\` safely?`,
        answer: `\`Pause()\` runs. The old app calls slot 1, which held \`Stop\` when it was compiled and now holds \`Pause\`; virtual calls go by slot number, never by name. Add a new interface instead, such as \`IScanner2\` with \`Pause\`, returned by a new creation function, and leave \`IScanner\` untouched. Appending \`Pause\` at the end is the nearest wrong fix. It still breaks vendors who implement \`IScanner\` themselves, because their vtables have no slot for it.`,
      },
    ],
    sources: [
      { title: 'Microsoft Learn: Portability at ABI boundaries', url: 'https://learn.microsoft.com/en-us/cpp/cpp/portability-at-abi-boundaries-modern-cpp' },
      { title: 'cppreference: offsetof', url: 'https://en.cppreference.com/w/cpp/types/offsetof' },
    ],
  },

  'language-errors': {
    minutes: 30,
    problem: `A vendor writes their endpoint agent in C and calls \`scanner_scan_file()\` from your DLL. A recent agent-written change inside the SDK calls a function that throws a C++ exception when a file is locked. The exception leaves your \`extern "C"\` function and enters C code that has no idea what a C++ exception is. The vendor's process ends, and their support team sees a crash in your DLL.`,
    sections: [
      {
        title: 'How an exception travels',
        body: `A C++ **exception** works much like one in Dart, Python or C#: \`throw\` stops normal flow, and control jumps to the nearest matching \`catch\`. On the way, the runtime **unwinds** the stack. It leaves each function frame and runs the destructors of its local objects, which is how RAII cleans up.

\`\`\`cpp
#include <iostream>
#include <stdexcept>
#include <string>

int ParseThreshold(const std::string& s) {
    return std::stoi(s);   // throws std::invalid_argument for "abc"
}

int main() {
    try {
        ParseThreshold("abc");
    } catch (const std::invalid_argument& e) {
        std::cout << "bad input: " << e.what() << '\\n';
    }
}
\`\`\`

With GCC 13 this prints \`bad input: stoi\`; each standard library chooses its own message text.

Two rules matter later. If an exception leaves a function marked **\`noexcept\`** (a promise not to throw), the program calls \`std::terminate\` and ends. Destructors are \`noexcept\` by default, so a destructor that lets an exception escape also ends the program.

Unwinding follows compiler-specific conventions: the Itanium C++ ABI with GCC and Clang on Linux and macOS, and MSVC's own scheme on Windows. Code in another language, or built by a different toolchain, does not follow them.`,
      },
      {
        title: 'Why the public API returns error codes',
        body: `An **error code** is a value a function returns to say what went wrong, such as 0 for success and 2 for access denied. Many SDKs use exceptions inside and return error codes at the public boundary because:

- **Callers may not be C++.** C, C#, Go, Python \`ctypes\` and Dart FFI cannot catch a C++ exception.
- **C++ callers may use another toolchain.** Throwing across a DLL boundary works reliably only when both sides share the compiler, standard library and exception settings, and some vendors turn exceptions off (\`-fno-exceptions\`).
- **Compilers may assume C functions do not throw.** Under MSVC's common \`/EHsc\` option, the \`c\` tells the compiler that \`extern "C"\` functions never throw, so an exception escaping one gives undefined results.
- **Codes stay stable.** An enum of integers looks the same to every language and compiler.

\`\`\`cpp
// scanner_api.h (public; compiles as C and as C++)
#ifdef __cplusplus
extern "C" {
#endif

typedef enum scanner_result {
    SCANNER_OK = 0,
    SCANNER_E_INVALID_ARG = 1,
    SCANNER_E_ACCESS_DENIED = 2,
    SCANNER_E_OUT_OF_MEMORY = 3,
    SCANNER_E_INTERNAL = 99
} scanner_result;

SCANNER_API scanner_result scanner_scan_file(const char* path, int* out_threat_count);

#ifdef __cplusplus
}
#endif
\`\`\`

\`\`\`cpp
// scanner_api.cpp (inside the DLL)
#include "scanner_api.h"
#include <new>   // std::bad_alloc

extern "C" scanner_result scanner_scan_file(const char* path, int* out_threat_count) {
    if (path == nullptr || out_threat_count == nullptr) return SCANNER_E_INVALID_ARG;
    try {
        *out_threat_count = internal::ScanFile(path);   // SDK code; may throw
        return SCANNER_OK;
    } catch (const internal::AccessDenied&) {
        return SCANNER_E_ACCESS_DENIED;
    } catch (const std::bad_alloc&) {
        return SCANNER_E_OUT_OF_MEMORY;
    } catch (...) {                  // any other exception type
        return SCANNER_E_INTERNAL;   // nothing escapes into the caller
    }
}
\`\`\`

\`SCANNER_API\` is the export macro from the libraries lesson. \`catch (...)\` catches every C++ exception, including types not derived from \`std::exception\`.`,
      },
      {
        title: 'Error codes have their own traps',
        body: `- **Ignored results.** A caller can drop a return value unnoticed. In C++ code, mark functions or types \`[[nodiscard]]\` (C++17) so the compiler warns when a result is ignored.
- **Renumbering.** The values are compiled into every vendor app. Give new codes new numbers; never change or reuse an old one.
- **Lost detail.** A code says what kind of failure happened. For details, add a separate function such as \`scanner_last_error_message()\`.
- **Half-written outputs.** Document what an output parameter holds after a failure, for example "unchanged", and test it.

Inside the SDK, C++ code can use exceptions, or C++23's \`std::expected<T, E>\`, a return type holding either a value or an error, like a \`Result\` type in other languages.`,
      },
    ],
    example: {
      title: 'A locked file at the boundary',
      steps: [
        `**Input.** A C caller scans a file that another process has locked. \`internal::ScanFile\` throws \`internal::AccessDenied\`.`,
        `**Without the wrapper.** The exception leaves the \`extern "C"\` function. C has no \`catch\`, so no handler is found, and in practice the vendor's process ends through \`std::terminate\` or an unhandled-exception crash.`,
        `**With the wrapper.** \`catch (const internal::AccessDenied&)\` turns the exception into \`SCANNER_E_ACCESS_DENIED\` (2). The vendor's code logs it, skips the file and continues.`,
        `**Test.** A GoogleTest case makes the internal scanner throw through a test hook, then asserts \`EXPECT_EQ(scanner_scan_file("locked.bin", &count), SCANNER_E_ACCESS_DENIED)\` and that \`count\` is unchanged.`,
      ],
      result: `The failure becomes a value the caller can handle, and the vendor's process keeps running. A close alternative ends the wrapper with \`catch (const std::exception&)\` instead of \`catch (...)\`. It handles most cases, but a third-party library that throws its own type, not derived from \`std::exception\`, still escapes and still ends the process.`,
    },
    agentMistake: `Agents add boundary functions that call throwing APIs directly:

\`\`\`cpp
extern "C" scanner_result scanner_file_size(const char* path, uint64_t* out) {
    *out = std::filesystem::file_size(path);   // throws filesystem_error on failure
    return SCANNER_OK;
}
\`\`\`

\`std::filesystem::file_size(path)\` throws \`std::filesystem::filesystem_error\` when the file is missing or unreadable. Other common throwers are \`std::stoi\`, \`vector::at\`, growing a \`std::string\`, and \`new\`, which throws \`std::bad_alloc\`. Wrap the body the same way, or call \`file_size(path, ec)\`, which reports failure through a \`std::error_code\` instead of throwing. In review, check that every function in the public C API file has its whole body wrapped.`,
    verify: `- **Negative tests at the boundary.** For each public function, force each failure (null pointer, missing file, locked file, injected \`bad_alloc\`) and assert the exact code. Wrap the call in \`EXPECT_NO_THROW(...)\` so a leaked exception fails the test with a clear message.
- **Compile the header as C.** A \`consumer.c\` that includes \`scanner_api.h\` and calls one function proves the header has no C++-only syntax.
- **Static analysis.** clang-tidy's \`bugprone-exception-escape\` check reports functions that must not throw, such as \`noexcept\` functions and destructors, when an exception can escape them. Its \`FunctionsThatShouldNotThrow\` option adds your public API names.
- **Code values.** \`static_assert(SCANNER_E_ACCESS_DENIED == 2);\` for each code catches renumbering.`,
    misconception: {
      claim: `SDKs avoid exceptions because exceptions are slow.`,
      correction: `With mainstream 64-bit compilers, code that does not throw pays very little for exception support; the cost comes mostly when an exception is actually thrown. SDKs keep exceptions away from the public boundary because callers in other languages or toolchains cannot catch them. Inside the SDK, exceptions can be a good choice.`,
    },
    recap: [
      `An exception unwinds through frames using compiler-specific rules. C, C# and other callers cannot catch it, and leaving a \`noexcept\` function calls \`std::terminate\`.`,
      `A public C API catches everything, with \`catch (...)\` last, and returns stable error codes that are never renumbered.`,
      `Test every failure path at the boundary, and compile the public header as C.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `What happens when an exception leaves a function marked \`noexcept\`?`,
        answer: `\`std::terminate\` is called and the program ends, so no caller gets a chance to catch it. The nearest wrong answer is "the caller's \`catch\` handles it", which is true only for functions allowed to throw.`,
      },
      {
        kind: 'scenario',
        question: `An agent's diff renumbers the error enum so the values are sequential: \`SCANNER_E_INTERNAL\` changes from 99 to 4. All SDK tests pass. Do you approve it?`,
        answer: `No. Vendor apps compiled \`if (r == 99)\` into their binaries, so after the update an internal error no longer matches their check and may be treated as some other result. Error code values are part of the ABI: new values get new numbers, and old ones never change. Approving because tests pass is the nearest wrong call; the SDK's tests are rebuilt with the new header, so they cannot notice.`,
      },
      {
        kind: 'transfer',
        question: `A class inside the SDK closes a log file in its destructor, and the close call can throw. Nothing here crosses the public boundary. What can still go wrong?`,
        answer: `Destructors are \`noexcept\` by default. If the close throws and the exception leaves the destructor, \`std::terminate\` ends the process, even in pure C++ code. Catch and log inside the destructor, or close in a normal function that can report the error. The nearest wrong belief is that only the public C boundary needs care; the \`noexcept\` rule applies everywhere.`,
      },
    ],
    sources: [
      { title: 'Microsoft Learn: Modern C++ best practices for exceptions and error handling', url: 'https://learn.microsoft.com/en-us/cpp/cpp/errors-and-exception-handling-modern-cpp' },
      { title: 'Microsoft Learn: /EH (Exception handling model)', url: 'https://learn.microsoft.com/en-us/cpp/build/reference/eh-exception-handling-model' },
      { title: 'cppreference: noexcept specifier', url: 'https://en.cppreference.com/w/cpp/language/noexcept_spec' },
    ],
  },

  'concurrency-mutex': {
    minutes: 30,
    problem: `The SDK scans files on four worker threads and counts them with \`filesScanned++\`. A test scans 10,000 files and expects 10,000. It passes on your laptop. On CI it occasionally reports a slightly lower number, and nobody can reproduce it. The counter has a data race. In C++ that is undefined behavior, so a wrong count is only the mildest possible outcome.`,
    sections: [
      {
        title: 'Threads share memory, and ++ is three steps',
        body: `A **thread** is an independent sequence of instructions inside one process, and all threads of a process share its memory. Dart **isolates** are different. They share nothing and pass messages. In CPython, the global interpreter lock normally lets only one thread run Python bytecode at a time. C# threads behave like C++ threads.

\`counter++\` looks like one step, but the CPU does three: **load** the value into a register, **add** 1, **store** it back. Thread 1 loads 0, thread 2 loads 0, thread 1 stores 1, thread 2 stores 1, and one increment is lost.

\`\`\`cpp
#include <iostream>
#include <thread>
#include <vector>

int main() {
    int counter = 0;
    std::vector<std::thread> threads;
    for (int t = 0; t < 4; ++t) {
        threads.emplace_back([&counter] {
            for (int i = 0; i < 100000; ++i) ++counter;   // data race
        });
    }
    for (auto& th : threads) th.join();   // join: wait for the thread to finish
    std::cout << counter << '\\n';
}
\`\`\`

With GCC 13 on Linux, two unoptimized runs printed 167097 and 199401 instead of 400000. Built with \`-O2\` it printed 400000, because the optimizer merged each thread's loop into one addition. That correct-looking result is luck; the program is still wrong.`,
      },
      {
        title: 'Why a data race is undefined behavior',
        body: `The C++ standard defines a **data race** as two threads accessing the same memory location, at least one of them writing, with nothing ordering the two accesses. Accesses are ordered when one **happens before** the other through synchronization, such as a mutex, an atomic operation or \`join()\`. A program with a data race has **undefined behavior**.

That rule lets compilers optimize each thread as if no other thread touched its variables, so the damage goes beyond lost updates:

- \`while (!done) {}\` on a plain \`bool done\` may be compiled to read \`done\` once and spin forever.
- On some platforms a 64-bit value can be **torn**: a reader sees half of an old value and half of a new one.
- A thread reading a \`std::string\` or \`std::vector\` while another writes it can follow a pointer into freed memory and crash.

\`volatile\` does not help in C++. It makes no operation atomic and orders nothing between threads. (C#'s \`volatile\` does carry ordering rules, a common source of confusion.) Threads that only read shared data never race.`,
      },
      {
        title: 'A mutex makes the steps happen one thread at a time',
        body: `A **mutex** (mutual exclusion) is a lock that only one thread can hold at a time; a thread that tries to lock it while another holds it waits. The code between lock and unlock is the **critical section**.

\`\`\`cpp
#include <mutex>

int counter = 0;
std::mutex counterMutex;   // guards counter

void AddOne() {
    std::lock_guard<std::mutex> lock(counterMutex);   // locks here
    ++counter;
}   // lock's destructor unlocks, even if an exception is thrown
\`\`\`

\`std::lock_guard\` applies RAII to locking, so no code path can forget to unlock. Unlocking also publishes the writes made under the lock, so the next thread to lock the same mutex is guaranteed to see them.

- **Every access** to the guarded data, reads included, must hold the **same** mutex.
- Keep critical sections short, and do not call unknown callbacks while holding a lock (the deadlock lesson shows why).
- For a single counter, \`std::atomic<int>\` is simpler. Use a mutex when several values must change together, so readers never see a half-updated state.`,
      },
    ],
    example: {
      title: 'Guarding scan progress',
      steps: [
        `**Input.** \`struct Progress { int files; std::int64_t bytes; std::string lastPath; };\` Four workers update it after each file. A UI thread reads it every 100 ms to draw a progress bar.`,
        `**Decide.** The three fields describe one moment, so one \`std::mutex\` guards the whole struct. Workers lock, update all three fields and unlock. The UI locks, copies the struct, unlocks, then draws from its copy.`,
        `**Observe before the fix.** A ThreadSanitizer build of the stress test prints \`WARNING: ThreadSanitizer: data race\` with two stack traces, a write in one worker and a previous write in another, both on the \`++files\` line.`,
        `**Observe after the fix.** TSan prints nothing, and the 10,000-file test returns 10,000 in each of 100 repeated runs.`,
      ],
      result: `Each update and each read now happens as one unit, and TSan sees every access ordered by the mutex. A close alternative locks only in the workers, because "the UI only reads". A read racing with a write is still a data race: TSan reports it, and the UI can copy \`lastPath\` while a worker is reallocating its buffer, which can crash.`,
    },
    agentMistake: `A typical agent diff adds a cache and locks only the writer:

\`\`\`cpp
class VerdictCache {
public:
    std::optional<Verdict> Find(const std::string& hash) const {
        auto it = items_.find(hash);             // no lock: "reads are safe"
        if (it == items_.end()) return std::nullopt;
        return it->second;
    }
    void Insert(const std::string& hash, Verdict v) {
        std::lock_guard<std::mutex> lock(mu_);
        items_[hash] = v;                        // may rehash and move every bucket
    }
private:
    mutable std::mutex mu_;
    std::unordered_map<std::string, Verdict> items_;
};
\`\`\`

\`Find\` can run during a rehash in \`Insert\` and walk freed bucket memory. In review, for every member touched by more than one thread, ask which mutex guards it and check that every access takes it. A \`// guarded by mu_\` comment per member helps the next reviewer, and Clang's Thread Safety Analysis (\`-Wthread-safety\` with \`GUARDED_BY\` annotations on an annotated mutex type) can enforce it at compile time.`,
    verify: `Build with **ThreadSanitizer** (TSan), a compiler mode that records memory accesses and locks at run time and reports accesses that are not ordered:

\`\`\`
clang++ -std=c++20 -g -O1 -fsanitize=thread race.cpp -o race && ./race
\`\`\`

\`g++\` accepts the same flag. TSan works with GCC and Clang on Linux and macOS. On Windows, use WSL, as the setup lesson's table says; MSVC has no TSan, and MinGW GCC supports neither ASan nor TSan. The report for the counter program starts (abridged):

\`\`\`
WARNING: ThreadSanitizer: data race (pid=763747)
  Read of size 4 at 0x7ffedc74b7e4 by thread T2:
    #0 operator() race.cpp:10
  Previous write of size 4 at 0x7ffedc74b7e4 by thread T1:
    #0 operator() race.cpp:10
\`\`\`

TSan reports a race whenever the unordered accesses happen during the run, even if the output was correct. It only sees code that ran, slows the program roughly 5 to 15 times, and cannot share a build with AddressSanitizer. When it reports anything, the process exits with code 66, so CTest marks the test failed.`,
    misconception: {
      claim: `On x86 an \`int\` write is atomic in hardware, so a race on an \`int\` is harmless.`,
      correction: `The C++ standard defines what your program means, and it makes a data race undefined behavior whatever the CPU does. \`++\` is still a separate load and store, and the compiler may keep the value in a register or merge loops. The counter example lost more than half of its increments on x86.`,
    },
    recap: [
      `A data race is two unordered accesses to the same location from different threads, at least one a write. It is undefined behavior, which is worse than a wrong number.`,
      `A mutex orders accesses. Every read and write of the guarded data must hold the same mutex, and \`lock_guard\` makes the unlock automatic.`,
      `ThreadSanitizer finds races that happened in a run even when the output looked right. Run it with GCC or Clang on Linux, macOS or WSL.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `In one sentence, what makes two memory accesses a data race?`,
        answer: `Two threads access the same memory location, at least one access is a write, and no synchronization orders them. The nearest wrong answer is "two threads use the same variable"; concurrent reads alone are not a race.`,
      },
      {
        kind: 'scenario',
        question: `Workers \`push_back\` findings into \`std::vector<Finding> findings_\` while holding \`mu_\`. An agent adds \`size_t Count() const { return findings_.size(); }\` with no lock, because "it only reads". Approve it, or change it?`,
        answer: `Change it. \`size()\` reads the vector's internal pointers while a worker's \`push_back\` may be writing them, which is a data race. Lock \`mu_\` in \`Count()\`, or keep a separate \`std::atomic<size_t>\` that workers increment. Marking the vector \`volatile\` is the nearest wrong fix; \`volatile\` orders nothing between threads.`,
      },
      {
        kind: 'transfer',
        question: `Dart developers rarely meet data races between isolates. Which property of isolates prevents them, and which C++ design copies that property?`,
        answer: `Isolates share no memory; they exchange messages, so two isolates never touch the same location. In C++, give each thread data only it writes, such as its own slots of a pre-sized vector, and read the results only after \`join()\`. One global mutex around everything is the nearest wrong reading. It is safe, but it shares state and makes the threads take turns.`,
      },
    ],
    sources: [
      { title: 'cppreference: Memory model (threads and data races)', url: 'https://en.cppreference.com/w/cpp/language/memory_model' },
      { title: 'cppreference: std::mutex', url: 'https://en.cppreference.com/w/cpp/thread/mutex' },
      { title: 'Clang: ThreadSanitizer', url: 'https://clang.llvm.org/docs/ThreadSanitizer.html' },
    ],
  },

  'concurrency-deadlock': {
    minutes: 30,
    problem: `The SDK has a \`PolicyStore\` guarded by \`policyMu\` and a \`ResultCache\` guarded by \`cacheMu\`. Under load, a vendor's endpoint agent freezes. CPU use drops to zero, no error is logged, and the UI stops updating. A process dump shows two threads, each waiting inside \`std::mutex::lock\`, each holding the lock the other wants.`,
    sections: [
      {
        title: 'How two locks deadlock',
        body: `A **deadlock** is a state where each thread in a group waits for a lock held by another thread in the group, so none can continue. The smallest case is two mutexes taken in opposite orders:

\`\`\`cpp
#include <mutex>

std::mutex a, b;

void T1() {
    std::lock_guard<std::mutex> la(a);
    std::lock_guard<std::mutex> lb(b);   // waits for b
}

void T2() {
    std::lock_guard<std::mutex> lb(b);
    std::lock_guard<std::mutex> la(a);   // waits for a
}
\`\`\`

If T1 locks \`a\` and T2 locks \`b\` before either takes its second lock, each waits for the other forever. If the timing does not line up, both finish, which is why deadlocking code can pass thousands of test runs.

A deadlock needs four conditions at once: each lock has one owner at a time, a thread holds one lock while waiting for another, nobody can take a lock away from its holder, and the waits form a **cycle**. Breaking any one prevents it; in practice you break the cycle. In real code the second lock is rarely in the same function. It usually sits in a function called while the first lock is held, or in a callback.`,
      },
      {
        title: 'Fix 1: one global lock order',
        body: `Choose an order and make every thread follow it, for example "\`policyMu\` before \`cacheMu\`". Then a thread waiting for \`policyMu\` holds nothing another thread needs, so no cycle can form.

The order applies across function calls, so code holding \`cacheMu\` must never call anything that takes \`policyMu\`. No single function shows the order, so write it next to the mutex declarations. Two habits keep nesting rare:

- Copy what you need, release the lock, then call other components.
- Never call unknown code while holding a lock: callbacks, virtual functions a vendor implements, or logging that may lock internally.

Locking a \`std::mutex\` that the same thread already holds is undefined behavior and usually hangs. \`std::recursive_mutex\` allows it, but needing one often means a function calls back into its own component halfway through an update.`,
      },
      {
        title: 'Fix 2: std::scoped_lock for locks taken together',
        body: `When one function needs several mutexes at the same moment, C++17's \`std::scoped_lock\` locks them all with a deadlock-avoidance algorithm (the same as \`std::lock\`) and unlocks them all at the end of the scope:

\`\`\`cpp
#include <mutex>

std::mutex quarantineMu, restoredMu;

void Restore() {
    std::scoped_lock lock(quarantineMu, restoredMu);   // both, or wait for both
    // move the record from the quarantine map to the restored map
}
\`\`\`

Another function may write \`std::scoped_lock lock(restoredMu, quarantineMu);\` in the other order, and the two still cannot deadlock. \`scoped_lock\` only knows the mutexes passed to it in that call, though. A lock taken later inside a called function is outside its protection, so nested locks across functions still need the global order.`,
      },
    ],
    example: {
      title: 'Finding the cycle in PolicyStore and ResultCache',
      steps: [
        `**Input.** \`ApplyPolicy()\` locks \`policyMu\`, then calls \`cache.InvalidateAll()\`, which locks \`cacheMu\`. \`StoreResult()\` locks \`cacheMu\`, then calls \`policy.CurrentVersion()\`, which locks \`policyMu\`.`,
        `**Draw the lock graph.** An arrow means "held while taking". The first path gives policy → cache, the second cache → policy. Together they form a cycle.`,
        `**Decide.** Keep "policy before cache" and remove the cache → policy arrow. \`StoreResult()\` reads \`policy.CurrentVersion()\` first with no lock held, then locks \`cacheMu\` and stores the result tagged with that version. Lookups ignore results tagged with an older version, so a policy change between the two steps cannot leave a stale result in use.`,
        `**Observe.** Before the fix, a two-thread stress test with 100,000 iterations per thread hangs on some runs, and its CTest timeout turns the hang into a failure. ThreadSanitizer reports \`lock-order-inversion (potential deadlock)\` even on runs that finished. After the fix, both are clean.`,
      ],
      result: `The lock graph has no cycle, so no timing can deadlock it. A close alternative replaces \`lock()\` with \`try_lock()\` in a retry loop. That avoids a permanent hang, but threads can keep failing and retrying together (a **livelock**), and the cycle stays in the design for the next change to trip over.`,
    },
    agentMistake: `Agents often fix one race by adding a lock without checking which locks callers already hold, or which locks the called functions take:

\`\`\`cpp
void ResultCache::Store(const Result& r) {
    std::lock_guard<std::mutex> lock(cacheMu_);
    if (r.policyVersion != policy_.CurrentVersion())   // CurrentVersion() locks policyMu
        return;
    items_[r.path] = r;
}
\`\`\`

Each function looks correct alone; the deadlock exists only between this function and \`ApplyPolicy()\` in another file. In review, for every lock a diff adds, list which locks a caller may already hold and which functions run while this one is held. If either list reaches another component's lock, check it against the documented order.`,
    verify: `- **ThreadSanitizer** detects an inconsistent lock order even when the run did not hang. For the \`T1\`/\`T2\` program above, with the two threads run one after the other so no hang could happen, GCC 13's TSan still printed (abridged):

\`\`\`
WARNING: ThreadSanitizer: lock-order-inversion (potential deadlock) (pid=763804)
  Cycle in lock order graph: M0 (0x55f552a9c080) => M1 (0x55f552a9c040) => M0
  Mutex M1 acquired here while holding mutex M0 in thread T1:
    #4 T1() lockorder.cpp:7
  Mutex M0 acquired here while holding mutex M1 in thread T2:
    #4 T2() lockorder.cpp:12
\`\`\`

- **Stress test with a timeout.** Run both code paths from several threads in a loop, with a CTest timeout so a hang fails CI: \`set_tests_properties(cache_stress PROPERTIES TIMEOUT 60)\`.
- **When something hangs**, attach a debugger and read every thread's stack: \`gdb -p <pid>\` then \`thread apply all bt\` on Linux, or the Parallel Stacks window in Visual Studio. Two threads waiting in \`lock\`, each holding what the other wants, is the signature.`,
    misconception: {
      claim: `\`std::scoped_lock\` prevents all deadlocks.`,
      correction: `It prevents deadlock among the mutexes passed to it in one call. If code holding a \`scoped_lock\` later takes a different mutex inside a called function, that lock is outside its protection, and a cycle is possible again. Nested locks still need one documented order.`,
    },
    recap: [
      `A deadlock is a cycle of threads, each holding a lock the next one wants. Opposite lock orders in two code paths are the usual cause.`,
      `Break the cycle with one global lock order and by not calling other components or callbacks while holding a lock. Use \`std::scoped_lock\` when one place needs several mutexes at once.`,
      `ThreadSanitizer reports lock-order inversions without needing the hang, and stress tests need a timeout so a hang fails instead of blocking CI.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Thread 1 holds A and waits for B. Thread 2 holds B and waits for C. Thread 3 holds C and waits for A. Is this a deadlock?`,
        answer: `Yes. The waits form a cycle (1 waits on 2, 2 on 3, 3 on 1), so no thread can proceed. The nearest wrong answer is "only two threads can deadlock"; a cycle of any length is enough.`,
      },
      {
        kind: 'scenario',
        question: `One function must move a record from \`quarantine_\` (guarded by \`qMu\`) to \`restored_\` (guarded by \`rMu\`), and no other thread may ever see the record in neither map. What do you write?`,
        answer: `\`std::scoped_lock lock(qMu, rMu);\`, then erase from one map and insert into the other inside that scope. Both locks are held for the whole move, and \`scoped_lock\` cannot deadlock with a function naming the same mutexes in the other order. The nearest wrong design locks \`qMu\`, removes the record, unlocks, then locks \`rMu\` and inserts. It cannot deadlock, but between the two steps the record is in neither map.`,
      },
      {
        kind: 'transfer',
        question: `The SDK calls a vendor's \`onThreatFound\` callback while holding its internal \`resultsMu\`. The vendor's callback calls \`scanner_get_results()\`, which locks \`resultsMu\`. What happens, and what is the fix?`,
        answer: `The same thread locks a \`std::mutex\` it already holds. That is undefined behavior, and in practice the thread usually hangs forever. Collect what the callback needs, release \`resultsMu\`, then call the callback. \`std::recursive_mutex\` is the nearest wrong fix. The hang stops, but the vendor's code then runs while the SDK's data may be half-updated.`,
      },
    ],
    sources: [
      { title: 'cppreference: std::scoped_lock', url: 'https://en.cppreference.com/w/cpp/thread/scoped_lock' },
      { title: 'C++ Core Guidelines CP.22: never call unknown code while holding a lock', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rconc-unknown' },
      { title: 'CMake: TIMEOUT test property', url: 'https://cmake.org/cmake/help/latest/prop_test/TIMEOUT.html' },
    ],
  },

  'concurrency-atomic': {
    minutes: 30,
    problem: `An agent adds scan cancellation. The UI sets a plain \`bool cancelRequested = true;\` and the worker checks it between files. In the release build the scan sometimes never stops. The same diff makes \`CancelScan()\` wait for the worker with \`cv.wait(lock)\`, which hangs whenever the worker finished before the wait started. Both bugs come from sharing state between threads without the right tool.`,
    sections: [
      {
        title: 'When an atomic is enough',
        body: `An **atomic** operation is indivisible, so other threads see it either not started or complete, never half done. \`std::atomic<T>\` makes operations on one variable atomic and ordered, so concurrent access to it is not a data race.

\`\`\`cpp
#include <atomic>
#include <string>
#include <vector>

void ScanOne(const std::string& path);

std::atomic<int> filesScanned{0};
std::atomic<bool> cancelRequested{false};

void Worker(const std::vector<std::string>& files) {
    for (const auto& f : files) {
        if (cancelRequested.load()) return;   // sees the UI's store
        ScanOne(f);
        filesScanned.fetch_add(1);            // one indivisible read-modify-write
    }
}
\`\`\`

An atomic is enough for **one independent value**: a counter, a flag, a statistic. It is not enough in two cases:

- **Several values must change together.** A reader can see one atomic updated and the other not. Use a mutex.
- **You check, then act.** \`if (active.load() < kMax) ++active;\` is two operations, and another thread can act between them. Use a mutex, or \`compare_exchange\`, which writes only if the value is still the one you read:

\`\`\`cpp
#include <atomic>

constexpr int kMaxActive = 4;
std::atomic<int> active{0};

bool TryStartScan() {
    int cur = active.load();
    while (cur < kMaxActive && !active.compare_exchange_weak(cur, cur + 1)) {
        // On failure cur holds the current value, and the loop re-checks the limit.
        // The weak form may also fail spuriously; the loop simply retries.
    }
    return cur < kMaxActive;
}
\`\`\`

Atomic operations take an optional **memory order**, which controls how they order the memory accesses around them. The default, \`std::memory_order_seq_cst\`, is the strictest and easiest to reason about. \`memory_order_relaxed\` suits a statistics counter nothing depends on. When an agent writes \`relaxed\` on a flag that announces other data is ready, ask for the justification.`,
      },
      {
        title: 'Waiting for a condition',
        body: `A thread that must wait for something, such as "the queue has a job", should sleep instead of spinning in a loop that keeps a CPU core busy. A **condition variable** lets a thread sleep until another thread notifies it.

\`\`\`cpp
#include <condition_variable>
#include <mutex>
#include <queue>
#include <string>

void ScanOne(const std::string& path);

std::mutex mu;
std::condition_variable cv;
std::queue<std::string> jobs;   // guarded by mu
bool shuttingDown = false;      // guarded by mu

void Producer(std::string path) {
    {
        std::lock_guard<std::mutex> lock(mu);
        jobs.push(std::move(path));
    }
    cv.notify_one();
}

void Consumer() {
    for (;;) {
        std::unique_lock<std::mutex> lock(mu);
        cv.wait(lock, [] { return !jobs.empty() || shuttingDown; });
        if (jobs.empty()) return;   // shutting down, nothing left
        std::string path = std::move(jobs.front());
        jobs.pop();
        lock.unlock();              // do not hold the lock while scanning
        ScanOne(path);
    }
}
\`\`\`

\`cv.wait(lock, pred)\` behaves like \`while (!pred()) cv.wait(lock);\`. Each plain \`wait\` unlocks the mutex and sleeps in one step, then relocks when it wakes; that is why it needs a \`std::unique_lock\`, which can unlock and relock, where a \`lock_guard\` cannot. The **predicate**, the condition written as a lambda, protects against two real events:

- A **spurious wakeup**: \`wait\` may return with no notify at all. The loop re-checks and sleeps again.
- A **lost wakeup**: the notify happened before the thread started waiting. The predicate is already true, so the thread never sleeps.`,
      },
      {
        title: 'Why the flag must change under the mutex',
        body: `Write the variables a predicate reads while holding the same mutex, **even if they are atomic**. Otherwise this order is possible. The waiter checks the predicate and gets false. The other thread sets the flag and calls \`notify_one()\`. Then the waiter goes to sleep. The notify found nobody waiting, and the waiter sleeps forever. Setting the flag under the mutex puts the change either before the waiter's check or after it is asleep, never in between.

C++20 adds simpler tools for common cases: \`std::latch\` for "wait until N things finish", and \`std::jthread\` with \`std::stop_token\` for cancellation. If you own the thread, \`join()\` is the simplest way to wait for it to finish.`,
      },
    ],
    example: {
      title: 'Cancel, then wait until the worker has really stopped',
      steps: [
        `**Input.** \`CancelScan()\` must stop a worker that runs as a thread-pool task, and must not return until the worker has stopped using the scan buffers, because the caller frees them next. The pool owns the thread, so there is nothing to \`join()\`.`,
        `**Decide the flag.** "Please stop" is one independent value the worker checks between files: \`std::atomic<bool> cancelRequested\`.`,
        `**Decide the wait.** "Worker finished" is a condition to sleep on: \`bool finished\` guarded by \`mu\`. The worker sets it under the lock and calls \`cv.notify_all()\`. \`CancelScan()\` calls \`cv.wait(lock, [&] { return finished; });\`.`,
        `**Observe.** A stress test runs 10,000 start-then-cancel cycles, waiting with \`wait_for\` and a 5-second timeout so a hang fails the test. The original version hangs on cycles where the worker finished first, and TSan reports a data race on the plain \`bool\`. The fixed version completes, and TSan is clean.`,
      ],
      result: `The flag is atomic because it is a single value, and the wait has a predicate because it waits for a condition. A close alternative is \`while (!finished.load()) {}\` on a \`std::atomic<bool>\`. It is correct, but it keeps a CPU core busy for the whole wait, which an endpoint agent on a user's laptop should not do.`,
    },
    agentMistake: `Agents often produce this shape:

\`\`\`cpp
bool ready = false;              // shared, not atomic, not guarded
std::mutex mu;
std::condition_variable cv;

void Signal() {
    ready = true;                // written without the mutex
    cv.notify_one();
}

void Wait() {
    std::unique_lock<std::mutex> lock(mu);
    cv.wait(lock);               // no predicate
}
\`\`\`

It has three bugs: a data race on \`ready\`, a lost wakeup when \`Signal()\` runs before \`Wait()\`, and an early return on a spurious wakeup. In review, check that every \`wait\` has a predicate, that every variable the predicate reads is written under the same mutex, and that every flag shared between threads is atomic or guarded.`,
    verify: `- **ThreadSanitizer** reports the non-atomic flag as a data race (setup in the mutex lesson; GCC or Clang on Linux, macOS or WSL).
- **Turn hangs into failures.** In tests, wait with \`cv.wait_for(lock, std::chrono::seconds(5), pred)\`. It returns \`false\` on timeout, so \`ASSERT_TRUE(...)\` fails cleanly instead of hanging CI.
- **Force the bad order.** One test signals before the wait starts. Without a predicate it hangs every time, so the lost-wakeup bug becomes deterministic.
- **Repeat** the start and cancel cycle thousands of times (see the repeat-and-stress lesson).`,
    misconception: {
      claim: `A \`volatile bool\` is the right way to share a stop flag between threads.`,
      correction: `In C#, \`volatile\` reads and writes carry ordering guarantees, which is where this habit comes from. In C++, \`volatile\` makes nothing atomic and orders nothing between threads, so a \`volatile bool\` shared by two threads is still a data race. Use \`std::atomic<bool>\`.`,
    },
    recap: [
      `Use \`std::atomic\` for one independent value. Use a mutex when several values change together, or when you check a value and then act on it.`,
      `Wait with \`cv.wait(lock, predicate)\`; the predicate handles both spurious and lost wakeups.`,
      `Write the variables a predicate reads while holding the waiter's mutex, even if they are atomic.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `\`std::atomic<int> n{0};\` Two threads each run \`n = n + 1;\` once. Is the final value always 2?`,
        answer: `No. \`n = n + 1\` is an atomic load followed by a separate atomic store, and the other thread can load in between, so one increment can be lost. \`++n\` or \`n.fetch_add(1)\` is a single read-modify-write and always gives 2. The nearest wrong answer is "yes, because \`n\` is atomic". Each operation is atomic, but the pair is not.`,
      },
      {
        kind: 'scenario',
        question: `A worker reports \`threatsFound\` and \`lastThreatPath\` to the UI after each detection. Do you use two atomics or one mutex?`,
        answer: `One mutex guarding both, because the UI must never see a count that does not match the path. \`std::string\` cannot be used in \`std::atomic\` anyway, because it is not **trivially copyable**: it owns a heap buffer, so copying its raw bytes would not copy it correctly. Two atomics is the nearest wrong choice. Each field is safe alone, but the UI can read the pair half-updated.`,
      },
      {
        kind: 'transfer',
        question: `\`finished\` is already a \`std::atomic<bool>\`. Why must the worker still set it while holding the mutex the waiter passes to \`cv.wait(lock, [&] { return finished.load(); })\`?`,
        answer: `Without the mutex, the worker can set \`finished\` and notify after the waiter checked the predicate but before it went to sleep. The notify is lost, and the waiter sleeps forever. Holding the mutex while setting the flag puts the change before the check or after the sleep. The nearest wrong belief is that atomicity is enough; it prevents a data race, not this lost wakeup.`,
      },
    ],
    sources: [
      { title: 'cppreference: std::atomic', url: 'https://en.cppreference.com/w/cpp/atomic/atomic' },
      { title: 'cppreference: std::condition_variable', url: 'https://en.cppreference.com/w/cpp/thread/condition_variable' },
      { title: 'cppreference: condition_variable::wait', url: 'https://en.cppreference.com/w/cpp/thread/condition_variable/wait' },
    ],
  },

  'concurrency-10655': {
    minutes: 35,
    problem: `In METAL GEAR SOLID Master Collection running on AnyPS5, the slowest frame of the first page turn took between 73.7 and 113.0 ms. Part of that time was \`GuestMemory::ImportWatched\` hashing memory pages on the draw path. Your merged PR #10655 spread that hashing over several threads. An interviewer will ask why it was safe without locks, why small imports stay on one thread, and what the measurements showed, and you should say plainly how the work was done with your agent harness.`,
    sections: [
      {
        title: 'What the code does and where the time went',
        body: `**Guest memory** is the PS5 game's memory as the emulator holds it inside the PC process. An **import** is the step where the emulator hands a range of guest memory to the host (PC) graphics side for a draw. Windows can **write-watch** memory allocated with the \`MEM_WRITE_WATCH\` flag: the OS records which pages were written since the watch was last reset. A **page** here is 4 KiB.

\`GuestMemory::ImportWatched\` makes two passes around an import:

1. **Before:** hash every watched page in the import's range.
2. **After:** for every page the import reports as written, hash it again and compare. An unchanged hash means the report came from the import itself; a changed hash means a CPU store happened during the import.

Both passes ran on the calling thread, which is the draw path whenever a draw needs a new host import, so their time went straight into the frame.

Hashing was the smaller part of the cost. On Windows, the first touch of write-watched memory that was never touched before must **fault in** each page: the CPU raises a page fault, and the OS maps a physical page before the read can finish. A standalone loop over 64 MiB measured:

| Memory state | 1 thread | 4 threads |
|---|---|---|
| Fresh \`MEM_WRITE_WATCH\` memory | 33–67 ms | 12–20 ms |
| Pages already resident | 7–13 ms | about 3.3 ms |

Forcing the pages resident first with \`VirtualLock\` cost 47–57 ms, more than the problem it would remove.`,
      },
      {
        title: 'Splitting the work with no shared writes',
        body: `Both passes now split their pages into contiguous chunks, one per thread. Each thread writes only its own slots of a result array sized before the threads start. No memory location is written by two threads, so there is no data race and no lock. The calling thread reads the results only after every worker has been **joined** (waited for). \`join()\` is a synchronization point, so everything a thread wrote happens before \`join()\` returns.

The PR uses **\`std::jthread\`** (C++20), a \`std::thread\` that joins automatically in its destructor. Destroying a plain \`std::thread\` that is still running calls \`std::terminate\`, so \`jthread\` removes that risk on every early return.

A simplified sketch of the pattern, not the PR's code (C++20):

\`\`\`cpp
#include <algorithm>
#include <cstddef>
#include <cstdint>
#include <span>
#include <thread>
#include <vector>

std::uint64_t HashPage(const std::byte* page);

constexpr std::size_t kMinPagesPerThread = 1024;   // 1024 x 4 KiB = 4 MiB
constexpr std::size_t kMaxThreads = 4;

void HashPages(std::span<const std::byte* const> pages, std::span<std::uint64_t> out) {
    const std::size_t hw = std::max(1u, std::thread::hardware_concurrency());
    const std::size_t threads = std::min({kMaxThreads,
                                          std::max<std::size_t>(1, hw / 2),
                                          std::max<std::size_t>(1, pages.size() / kMinPagesPerThread)});
    const std::size_t chunk = (pages.size() + threads - 1) / threads;
    {
        std::vector<std::jthread> workers;
        for (std::size_t t = 1; t < threads; ++t) {
            const std::size_t begin = t * chunk;
            const std::size_t end = std::min(pages.size(), begin + chunk);
            workers.emplace_back([=] {   // copies begin, end and the two spans
                for (std::size_t i = begin; i < end; ++i) out[i] = HashPage(pages[i]);
            });
        }
        // The calling thread hashes the first chunk itself.
        for (std::size_t i = 0; i < std::min(chunk, pages.size()); ++i) out[i] = HashPage(pages[i]);
    }   // every jthread joins here, before anyone reads out
}
\`\`\`

A \`std::span\` is a view of an array that does not own it: a pointer plus a length. Checked against a single-threaded loop, this sketch gave identical hashes for 0, 1, 1023, 1024, 2048, 4097 and 10,000 pages, and ThreadSanitizer reported nothing.

Two details about the slots. Never use \`std::vector<bool>\` for per-thread results. It packs 8 values into each byte, so threads writing neighboring indices write the same byte, and TSan reports that as a race. Also, neighboring slots at chunk edges can share a **cache line**, the 64-byte block that CPU caches move as one unit, so the cores pass that line back and forth. This **false sharing** costs only speed, and with contiguous chunks it happens only at the few edges.`,
      },
      {
        title: 'How many threads, and when not to bother',
        body: `The PR's rule: up to 4 threads, at most half the **hardware threads** (the number \`std::thread::hardware_concurrency()\` reports), and at least 1024 pages (4 MiB) per thread. Small imports stay on the calling thread.

- **Minimum chunk.** Starting and joining an OS thread has a fixed cost, often tens of microseconds. From the resident-page numbers, hashing costs roughly 0.4 to 0.8 µs per page, so 1024 pages are about 0.4 to 0.8 ms of work, large next to a thread start. A 16-page import is about 10 µs of work, less than a thread would cost.
- **Half the hardware threads, at most 4.** The emulator's own threads, the game's threads and the GPU driver need cores at the same time. With more runnable threads than free cores, the OS keeps switching between them, and each switch costs time without adding work.
- **Amdahl's law.** If a fraction *p* of a task can run in parallel on *n* threads, the best speedup is \`1 / ((1 - p) + p / n)\`. The hashing loop got about 2 to 4 times faster on 4 threads; less than 4 is expected, because threads take time to start and some work, possibly including parts of the OS's page-fault handling, does not split perfectly. The frame improved less again, because hashing is only part of a frame. For illustration, if 40% of a frame ran in parallel, 4 threads would give at most \`1 / (0.6 + 0.1)\`, about 1.4 times.`,
      },
      {
        title: 'Keeping the check correct, and telling the story',
        body: `The **walk** is the step that goes through the pages the import reports as written and resets their write watch. Before the change, the after-import checks ran inside the walk's callback, page by page. Now the walk returns first, and the parallel checks run afterwards. The order that made the check correct is kept. Each page is still hashed after the walk has reset its write watch, so a CPU store in the window is caught as before.

| First page turn, METAL GEAR SOLID Master Collection | main | with #10655 |
|---|---|---|
| Slowest frame | 73.7–113.0 ms | 63.5–79.6 ms |
| Earlier batch, longest frame | 82.1–228.1 ms | 61.0–63.7 ms |

The ranges come from repeated runs, the honest way to report noisy frame times. A short answer you can adapt:

> "In AnyPS5 I contribute through an AI coding-agent harness I built, with test-first verification. In #10655, part of a slow page-turn frame was hashing write-watched pages on the draw path, mostly Windows faulting in fresh pages. With the agent, I split both hashing passes across up to four \`std::jthread\`s, each writing only its own result slots so no locks are needed, and kept small imports on the calling thread. My part was defining the problem, checking the design for races and ordering, and checking the measurements. The standalone loop went from 33–67 ms to 12–20 ms, and the slowest frame from up to 113 ms to under 80 ms."

Adjust the wording to match exactly what you did and what the agent did.`,
      },
    ],
    example: {
      title: 'From slow frame to merged change',
      steps: [
        `**Input.** The first page turn has a slow frame. \`ImportWatched\` hashes every watched page before and after a host import on the draw path. A standalone loop over 64 MiB of fresh \`MEM_WRITE_WATCH\` memory takes 33–67 ms on one thread.`,
        `**Options.** Skipping the hashes is unsafe, because CPU stores during the import would go unnoticed. Pre-faulting with \`VirtualLock\` measured 47–57 ms, which is worse. Splitting the pages over threads that each write their own slots needs no locks.`,
        `**Decide the limits.** At most 4 threads and half the hardware threads, at least 1024 pages per thread. Run the after-import checks once the walk has returned, still hashing each page after its write watch was reset.`,
        `**Observe.** The standalone loop takes 12–20 ms on four threads. In the game, the slowest frame of the first page turn drops from 73.7–113.0 ms on main to 63.5–79.6 ms.`,
      ],
      result: `The stall shrank because page faults and hashing now run on several cores at once, and no locks are needed because each thread owns its slots and the caller reads them only after the join. A close alternative is a shared \`std::vector\` filled with \`push_back\` under a mutex. It is correct, but the threads queue on the lock, and results arrive in random order, so each entry would also need its page number.`,
    },
    agentMistake: `An agent version of this change could look reasonable and contain two bugs:

\`\`\`cpp
std::vector<bool> changed(pages.size());            // bits share bytes across threads
for (std::size_t t = 0; t < threads; ++t) {
    workers.emplace_back([&] {                       // t captured by reference
        for (std::size_t i = t * chunk; i < std::min(n, (t + 1) * chunk); ++i)
            changed[i] = HashPage(pages[i]) != before[i];
    });
}
\`\`\`

\`std::vector<bool>\` makes neighboring results share a byte, so threads at chunk edges race. \`[&]\` captures the loop variable \`t\`, which the loop keeps changing and which no longer exists after the loop ends, while threads may still read it. Threads then hash the wrong ranges, and the reads of \`t\` are themselves a data race. GCC 13's TSan reported both patterns in small test programs. In review, check the slot type, check that per-thread indices are captured by value, and check that results are read only after every thread has joined.`,
    verify: `- **Equivalence test.** Compare the multi-threaded result with the single-threaded one at chunk boundaries: 0, 1, 1023, 1024, 1025, 2048 and 4097 pages, where off-by-one errors in the chunk arithmetic show up.
- **ThreadSanitizer.** The splitting helper does not depend on Windows write watching, so test it alone under TSan in WSL or a Linux CI job.
- **Repeat** the equivalence test many times, because a race may need a particular timing.
- **Measure like the PR.** A standalone loop isolates the cost (fresh versus resident pages, one thread versus four); the game measurement checks what a player sees. Report ranges over several runs, and use the slowest frame, because a stall is what players notice.`,
    misconception: {
      claim: `Four threads make the work four times faster.`,
      correction: `Only the parallel part speeds up, and it still pays for thread start-up and shared resources. The hashing loop got about 2 to 4 times faster on four threads, and the slowest frame improved much less, because the rest of the frame did not change. Amdahl's law sets that ceiling before you measure anything.`,
    },
    recap: [
      `Each thread writes only its own pre-sized slots, and the caller reads them after \`join\`, so there are no shared writes and no locks. \`std::jthread\` joins automatically.`,
      `At least 1024 pages per thread keeps thread start-up small next to the work; at most 4 threads and half the hardware threads leaves cores for the emulator and the game.`,
      `The cost was mostly Windows faulting in fresh write-watched pages. The loop went from 33–67 ms to 12–20 ms, and the slowest frame from 73.7–113.0 ms to 63.5–79.6 ms.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Why does the parallel hashing need no mutex?`,
        answer: `Each thread writes a different, pre-sized set of slots, so no location is written by two threads, and the caller reads the slots only after every thread has joined, which orders all the writes before the reads. The nearest wrong answer is "\`std::jthread\` locks for you"; it only joins in its destructor, and that join provides the ordering.`,
      },
      {
        kind: 'scenario',
        question: `Using the PR's rule (at most 4 threads, at most half the hardware threads, at least 1024 pages per thread), how many threads hash a 600-page import on an 8-thread CPU? And a 10,000-page import on a CPU with 4 hardware threads?`,
        answer: `600 pages: 600 / 1024 rounds down to 0, so the import stays on 1 thread, the calling thread. 10,000 pages on 4 hardware threads: the smallest of 4, 4 / 2 = 2 and 10,000 / 1024 ≈ 9 is 2 threads. The nearest wrong answer for the second case is 4; the half-the-hardware-threads limit is smaller than the cap.`,
      },
      {
        kind: 'transfer',
        question: `An OESIS feature must compute SHA-256 hashes of 50,000 files for a compliance report. How would you reuse this pattern, and what would you measure before choosing a thread count?`,
        answer: `Pre-size a 50,000-entry result vector, give each thread a contiguous index range, let each write only its own entries, and read the vector after joining. Keep a minimum batch size so small reports stay single-threaded. File hashing may be limited by the disk rather than the CPU, so measure one thread against several on a slow disk and an SSD; more threads may not help. A shared list filled with \`push_back\` under a mutex is the nearest wrong design, because the writers take turns and the file order is lost.`,
      },
    ],
    sources: [
      { title: 'AnyPS5 PR #10655: hash the pages of an import window on several threads', url: 'https://github.com/boykopovar/AnyPS5/pull/10655' },
      { title: 'cppreference: std::jthread', url: 'https://en.cppreference.com/w/cpp/thread/jthread' },
      { title: 'Microsoft Learn: VirtualAlloc (MEM_WRITE_WATCH)', url: 'https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualalloc' },
    ],
  },

  'concurrency-repeat': {
    minutes: 25,
    problem: `An agent reports "Fixed the race in the parallel scan. All tests pass." It ran the suite once. Last week the same test failed about once in fifty CI runs, so even with no fix at all, a single run would pass 98% of the time. You need evidence that matches how rare the failure is.`,
    sections: [
      {
        title: 'Why one passing run proves little',
        body: `A concurrency bug fails only when threads interleave in a particular way. The **scheduler**, the part of the OS that decides which thread runs on which core and when, makes different choices on every run, depending on load, core count and timing. A **flaky test** sometimes passes and sometimes fails on the same code.

If a test fails with probability *p* per run, the chance that *N* runs all pass anyway is \`(1 - p)^N\`.

| Failure rate *p* | Runs *N* | Chance all pass with the bug still present |
|---|---|---|
| 1 in 50 (2%) | 1 | 98% |
| 1 in 50 (2%) | 100 | about 13% |
| 1 in 50 (2%) | 150 | about 5% |
| 1 in 100 (1%) | 300 | about 5% |

A rough rule: for 95% confidence, run about 3 / p times. A bug that fails once in a thousand runs needs thousands of runs, so repetition is paired with tools that do not depend on luck.`,
      },
      {
        title: 'Make rare failures happen more often',
        body: `- **Repeat with CTest.** \`ctest --repeat until-fail:100\` (CMake 3.17 or newer) runs each selected test up to 100 times and stops at the first failure. \`-R\` selects tests by name, \`-j\` runs tests in parallel, which also adds CPU load, and \`--output-on-failure\` prints the failing run's log:

\`\`\`
ctest -R ParallelHash --repeat until-fail:200 -j 8 --output-on-failure
\`\`\`

CTest also has \`--repeat until-pass:N\`, which retries a failing test until it passes. That hides flakiness; keep it for known infrastructure problems, never as proof of a fix.
- **Repeat inside GoogleTest.** \`./tests --gtest_filter=ParallelHash.* --gtest_repeat=1000\`. \`--gtest_shuffle\` randomizes test order, which exposes tests that depend on leftovers from other tests.
- **Stress inside the test.** Loop the concurrent operation thousands of times, use more threads than cores, and vary input sizes, including chunk edges.
- **Widen the window.** In a test build, a \`std::this_thread::yield()\` or a short sleep at a suspicious point turns a rare interleaving into a common one.
- **Timeouts.** A deadlock hangs instead of failing, so give stress tests a CTest \`TIMEOUT\`.`,
      },
      {
        title: 'Sanitize: catch the race without the bad timing',
        body: `Repetition needs the bad interleaving to happen and to produce a visibly wrong result. ThreadSanitizer needs less: it reports two unordered accesses as soon as both happen in a run, even when the output was correct, so one TSan run often catches what hundreds of normal runs miss.

\`\`\`
cmake -S . -B build-tsan -DCMAKE_BUILD_TYPE=RelWithDebInfo -DCMAKE_CXX_FLAGS=-fsanitize=thread
cmake --build build-tsan
ctest --test-dir build-tsan --repeat until-fail:20 --output-on-failure
\`\`\`

The exit code 66 that TSan sets after a report makes CTest mark the test failed. \`--test-dir\` needs CMake 3.20 or newer; with older versions, run \`ctest\` inside \`build-tsan\`.

The limits from the mutex lesson still apply. TSan sees only code that ran, so tests must exercise the concurrent paths. It needs GCC or Clang on Linux, macOS or WSL, and it cannot share a build with AddressSanitizer.`,
      },
    ],
    example: {
      title: 'Proving the parallel hash fix',
      steps: [
        `**Input.** \`ParallelHash.MatchesSingleThread\` failed about once in 50 CI runs. An agent changed the code, ran the test once, and it passed.`,
        `**Reproduce first.** On the code before the fix, run \`ctest -R ParallelHash --repeat until-fail:300 -j 8\`. Suppose it fails on run 37. Now you know the test can catch the bug.`,
        `**Sanitize.** Run the same test in a TSan build of the old code. Suppose TSan reports a race on a \`std::vector<bool>\` write at a chunk edge. The agent's change replaced it with \`std::vector<std::uint8_t>\`, which matches the report.`,
        `**Prove the fix.** On the fixed code, 300 of 300 repeats pass and the TSan build reports nothing. Put both commands and results in the PR description.`,
      ],
      result: `The evidence now matches the bug: 300 passes leave about a 0.2% chance that a 2% failure is still present, TSan pointed at the cause, and the test was shown to fail on the old code. A close alternative is adding \`--repeat until-pass:3\` to CI. CI turns green, but a test that fails 2% of the time almost always passes within three tries, so the race ships.`,
    },
    agentMistake: `Agents under pressure to turn CI green tend to claim a fix after one run, add retries (\`until-pass\`, a retry decorator, a "rerun failed jobs" step), add sleeps so threads happen to run in a safe order, or silence a TSan report with a suppression file or \`__attribute__((no_sanitize("thread")))\`.

\`\`\`cpp
StartWorkers();
std::this_thread::sleep_for(std::chrono::milliseconds(100));   // "give the workers time"
EXPECT_EQ(Results().size(), 4u);
\`\`\`

The sleep only makes the bad order rarer; on a loaded CI machine 100 ms may not be enough. Wait for the real event instead: join the threads, or use a condition variable with a predicate and a timeout. In review, ask for repeat counts and a TSan run in the PR description, reject sleep-based fixes, and require a written reason for every sanitizer suppression.`,
    verify: `- \`ctest --repeat until-fail:N\`, with N chosen from the failure rate (about 3 / p for 95% confidence), plus \`-j\` to add load.
- A ThreadSanitizer build of the same tests, run in CI on Linux. A team that builds only on Windows can cover its cross-platform code with a WSL or Linux job.
- **Test the test.** Reintroduce the bug, or check out the old commit, and confirm the stress test fails within your N runs. A stress test that never fails on broken code proves nothing about fixed code.
- Record the evidence in the PR: command, N, passes and the TSan result.`,
    misconception: {
      claim: `If a test passed 100 times in a row, the race is fixed.`,
      correction: `For a bug that fails 2% of the time, 100 straight passes still happen about 13% of the time with the bug present. Choose N from the failure rate, show the test fails on the old code, and add a ThreadSanitizer run, which does not need the bad timing to occur.`,
    },
    recap: [
      `The chance that N runs all pass despite a bug is \`(1 - p)^N\`; about 3 / p runs give 95% confidence.`,
      `\`ctest --repeat until-fail:N\`, \`--gtest_repeat\`, stress loops and timeouts make rare failures visible. \`until-pass\` and sleeps hide them.`,
      `ThreadSanitizer reports races that happened in a run even when results look right, and a stress test must be shown to fail on the broken code.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `What does \`ctest --repeat until-fail:100\` do, and how does it differ from \`until-pass:100\`?`,
        answer: `\`until-fail:100\` runs each test up to 100 times and stops at the first failure, so it hunts for a rare failure. \`until-pass:100\` retries a failing test until it passes, so it hides one. Treating \`until-pass\` as evidence of a fix is the nearest wrong choice.`,
      },
      {
        kind: 'scenario',
        question: `A test fails about once in 100 runs. The agent ran it 20 times, all green, and says the bug is fixed. How much does that tell you, and what do you ask for?`,
        answer: `Very little: with the bug still present, 20 straight passes happen with probability \`0.99^20\`, about 82%. Ask for about 300 runs (3 / 0.01) with \`ctest --repeat until-fail:300\`, a TSan run, and proof that the same test fails on the old code. Accepting the 20 runs because "all passed" is the nearest wrong call.`,
      },
      {
        kind: 'transfer',
        question: `Your OESIS team builds and tests only on Windows with MSVC. How do you get ThreadSanitizer coverage, and what covers the Windows-only code?`,
        answer: `Add a Linux or WSL job that builds the cross-platform parts with Clang or GCC and \`-fsanitize=thread\` and runs their tests; OESIS is cross-platform, so much of its threading code can run there. For Windows-only paths, rely on stress loops with \`ctest --repeat\`, timeouts and lock-order review. Looking for a TSan switch in MSVC is the nearest wrong plan; MSVC offers \`/fsanitize=address\` but no thread sanitizer.`,
      },
    ],
    sources: [
      { title: 'CMake: ctest(1) manual', url: 'https://cmake.org/cmake/help/latest/manual/ctest.1.html' },
      { title: 'Clang: ThreadSanitizer', url: 'https://clang.llvm.org/docs/ThreadSanitizer.html' },
      { title: 'GoogleTest: Advanced topics', url: 'https://google.github.io/googletest/advanced.html' },
    ],
  },
};
