import type { InterviewLessonSet } from '../lesson-types';

/**
 * Module 3 (language, libraries, ABI) and Module 4 (concurrency).
 * Compiler and sanitizer output quoted here came from GCC 13.3 on Ubuntu 24.04 (WSL), abridged where marked.
 */
export const cppAdvancedLessons: InterviewLessonSet = {
  'language-virtual': {
    minutes: 35,
    problem: `Here's a leak that no unit test notices. An agent adds a plugin system to the SDK. Each detection check is its own class, and every one of them derives from a base class called \`ProductCheck\`. The SDK keeps the checks in a \`std::vector<std::unique_ptr<ProductCheck>>\`.

All the tests pass. Then a vendor takes a **memory profile** of their app. A memory profile is a record, made by a profiling tool, of everything the app allocates and frees. It shows memory leaking every time the checks are reloaded.

So what's leaking? \`ProductCheck\` has no virtual destructor. When a check is thrown away, only its \`ProductCheck\` part is cleaned up, and whatever the derived class added is never destroyed. This lesson is about why one missing keyword does that.`,
    sections: [
      {
        title: 'Which function runs: virtual and non-virtual calls',
        body: `Before we get to the leak, you need to know how C++ decides which function to call. The basic rule is the same as in C#. The difference is that C++ often stays quiet where C# would warn you, and that's what catches people coming from C#.

Words you'll need:

- A **class** groups data together with the functions that work on it. Those functions are called **member functions**. C# calls them methods.
- A \`struct\` is the same thing as a class, except that its members are public by default.
- \`struct Derived : Base\` means \`Derived\` **inherits** from \`Base\`. It gets everything \`Base\` has, and it can add more.

Every \`Derived\` object contains a complete \`Base\` inside it. That's why a \`Base*\` can point to a \`Derived\` object. As in the memory lessons, a \`Base*\` is a pointer: a variable holding the address of a \`Base\`.

Sometimes a derived class needs its own version of a function from the base class. Replacing the base version is called **overriding**. A function that is allowed to be overridden is called **virtual**.

As in C#, functions are **non-virtual by default**. Only a function that the base class marks \`virtual\` can be overridden.

So when you call a function through a \`Base*\`, how does the program pick a version? It depends on that keyword:

- Without \`virtual\`, the compiler picks the function from the **static type**. The static type is the type written in the code, here \`Base*\`. The choice is made once, at compile time.
- With \`virtual\`, the program picks the function while it runs, from the **dynamic type**. The dynamic type is the type of the object really sitting at that address, here \`Derived\`.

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

Look at the first line. \`p->name()\` ran the base version, even though the object is a \`Derived\`. When \`Derived\` declares a non-virtual function with the same name, it only **hides** the base one. The derived version is used when the static type is \`Derived\`, and never through a \`Base*\`.

Now the \`override\` keyword. In C++, a function with the same name, parameter types and \`const\` as a base \`virtual\` function overrides it automatically, whether or not it says \`override\`. So why write it? Because it asks the compiler to check that a base class really has a matching virtual function. Without the keyword, a typo in the signature quietly creates a brand-new function that nobody calls. With it, the typo becomes a build error. The keyword is optional, but write it every time.

C# is stricter here, which is why the C++ rule can catch you out. In C#, a method replaces a virtual one only when it is marked \`override\`. Without the keyword the compiler warns CS0114, and a call through a base-class reference still runs the base version.`,
      },
      {
        title: 'How the vtable finds the right function',
        body: `So how does a running program find \`Derived::speak\` when all it holds is a \`Base*\`? The C++ standard only says what a virtual call must do, not how. But GCC, Clang and MSVC all implement it the same way, so it's worth knowing.

Words you'll need:

- A **vtable**, short for virtual table, is an array of function addresses. Each class that has virtual functions gets one vtable.
- A **slot** is one entry in that array. There is one slot per virtual function.
- A **constructor** is the function that sets up a new object.
- The **vptr** is a hidden pointer stored inside every object of such a class. The constructor points it at the vtable of the object's class.

With those pieces, \`p->speak()\` takes three steps:

1. Read the vptr from the object.
2. Read the \`speak\` slot from the table the vptr points to.
3. Call the address found in that slot.

What does that cost? Two memory reads and an **indirect call**. An indirect call is a call to an address the program loads while it runs, instead of one fixed at compile time. Because the target isn't known in advance, the compiler usually can't **inline** the call. Inlining means copying the function's body into the caller, which saves the call entirely. The compiler can only do it when it can prove the object's type.

Each object also grows by one pointer. On x86-64, the 64-bit processor family in ordinary PCs, \`struct { int x; }\` is 4 bytes. The same struct with one virtual function is 16. Where do 16 bytes come from? There's the 8-byte vptr, the 4-byte \`int\`, and 4 bytes of **padding**. Padding is unused bytes the compiler adds. Here it rounds the struct up to 16, a multiple of 8. Why? In an array of these structs, every element's vptr then starts at an address divisible by 8, which is where the processor expects an 8-byte pointer to sit.

One more detail matters a lot for an SDK. Slot numbers are fixed when the calling code is compiled, and the SDK's customers compile their code against its headers. So if a new SDK version inserts or reorders virtual functions, the slot numbers change, but the customers' already-compiled code still uses the old ones. The ABI lesson covers this. **ABI** stands for application binary interface. It is the set of rules that lets separately compiled code work together.`,
      },
      {
        title: 'Virtual destructors, and where the leak comes from',
        body: `Now back to the leak. A **destructor** is the member function that runs when an object is destroyed. It's written \`~Base()\`, and its job is to release whatever the object owns.

Both \`delete p\` and \`std::unique_ptr<Base>\` destroy the object through a \`Base*\`. So which destructor runs? If \`~Base()\` is virtual, the call goes through the vtable to \`~Derived()\`, which cleans up the derived part and then runs \`~Base()\`. If \`~Base()\` is not virtual, the behavior is **undefined**. That means the C++ standard sets no rules at all for what happens.

In practice, only \`~Base()\` runs, so nothing that \`Derived\` added is ever destroyed. Any memory it owned **leaks**. Leaked memory stays allocated, but nothing can reach it or free it anymore.

\`\`\`cpp
#include <iostream>
#include <memory>
#include <vector>

struct Scanner {
    virtual bool detect() = 0;                      // pure virtual
    ~Scanner() { std::cout << "~Scanner\\n"; }       // BUG: not virtual
};

struct DefenderScanner : Scanner {
    std::vector<char> buffer = std::vector<char>(1 << 20);   // 1 MiB of zero bytes, owned by this object
    bool detect() override { return true; }
    ~DefenderScanner() { std::cout << "~DefenderScanner\\n"; }
};

int main() {
    std::unique_ptr<Scanner> s = std::make_unique<DefenderScanner>();
}
\`\`\`

With GCC 13 this prints only \`~Scanner\`, and the 1 MiB buffer leaks.

Two new words appear in that code. The \`= 0\` makes \`detect\` **pure virtual**. A pure virtual function has no body in the base class, and every derived class must supply one. A class with a pure virtual function is **abstract**. It exists only to be derived from, and you can't create one on its own, just like a C# \`abstract\` class.

So what's the rule to follow? The C++ Core Guidelines rule C.35 says a base class destructor should be either public and virtual, or protected and non-virtual. A **protected** member can be used only by the class itself and by classes derived from it, as in C#. So a protected destructor means outside code can't delete through the base pointer at all, and the leak can't happen.

One case can fool a test, so watch for it. A \`std::shared_ptr<Base>\` created by \`std::make_shared<Derived>()\` remembers the derived type and destroys the object correctly. The same class still leaks through \`unique_ptr\` or \`delete\`. So a test that only uses \`shared_ptr\` passes and proves nothing about the other two.`,
      },
    ],
    example: {
      title: 'Reviewing a new check interface',
      steps: [
        `**Input.** The diff adds \`struct ProductCheck { virtual int Run() const = 0; };\` and \`struct FirewallCheck : ProductCheck\`. \`FirewallCheck\` owns a \`std::string\`. The checks live in a \`std::vector<std::unique_ptr<ProductCheck>>\`.`,
        `**Ask the key question.** Is a \`FirewallCheck\` ever destroyed through a \`ProductCheck*\`? Yes. Every time the vector is cleared, each \`unique_ptr\` destroys its check through the base type. So \`ProductCheck\` needs \`virtual ~ProductCheck() = default;\`. The \`= default\` tells the compiler to write the empty body for you.`,
        `**Test it.** Make \`~FirewallCheck\` add one to a counter each time it runs. The test destroys a check through a \`unique_ptr<ProductCheck>\` and expects the counter to be 1. With GCC 13 it is 0 before the fix and 1 after.`,
        `**Lock it in.** Declare \`~FirewallCheck() override\`. Now, if the base destructor ever loses \`virtual\`, the build fails with "marked 'override', but does not override".`,
      ],
      result: `One line in the base class fixes the leak, and \`override\` turns any later regression into a build error.

What about making only \`~FirewallCheck()\` virtual instead? It's a tempting fix, and it doesn't work. \`delete\` uses the destructor of the static type, \`ProductCheck\`. That one is still non-virtual, so the program never looks in the vtable at all.`,
    },
    agentMistake: `Agents often write interface classes without a virtual destructor. Worse, during a cleanup they sometimes delete \`virtual ~Base() = default;\` because the line looks empty. They also write overrides whose signature is slightly off:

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

Why does the call return 0? The missing \`const\` makes \`FirewallCheck::Run\` a different function, so it overrides nothing. GCC 13 with \`-Wall\` warns "'virtual int ProductCheck::Run() const' was hidden".

In review, check two things. Every base class with virtual functions has a public virtual destructor or a protected one. And every overriding function says \`override\`.`,
    verify: `- **Warnings.** For GCC and Clang, add \`-Wnon-virtual-dtor\` to \`-Wall -Wextra\`. Why not rely on \`-Wall -Wextra\` alone? With GCC 13 they missed the \`unique_ptr<Scanner>\` program, because the \`delete\` happens inside a standard library header. \`-Wnon-virtual-dtor\` flagged the class itself. On MSVC, warning C4265 does the same job, but it is off by default, so turn it on with \`/w14265\`.
- **AddressSanitizer.** This is the compiler's memory-error checker from the memory lessons. It reported \`new-delete-type-mismatch\` for the \`Scanner\` program. The program allocated 32 bytes, the size of a \`DefenderScanner\`, and freed only 8, the size of a \`Scanner\`.
- **A unit test that counts destructor calls.** It uses GoogleTest, the C++ test framework the testing module covers. \`TEST\` defines one test case, and \`EXPECT_EQ\` fails the test if its two values differ.

\`\`\`cpp
#include <gtest/gtest.h>
#include <memory>

static int destroyed = 0;   // counts ~FirewallCheck calls (static here: visible only in this file)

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
      claim: `If a C++ derived function matches a \`virtual\` base function but leaves out \`override\`, it only hides the base function, the way it would in C#.`,
      correction: `In C++ it still overrides. A function with the same name, parameter types and \`const\` as a base \`virtual\` function overrides it whether or not you write \`override\`. The keyword only asks the compiler to check that an override really happens.

The real danger runs the other way. A small signature difference, such as a missing \`const\`, silently creates a new function. Only \`override\` turns that into a build error.`,
    },
    recap: [
      `A virtual call reads the object's hidden vptr, finds the right slot in its class's vtable and calls that address. A non-virtual call is fixed at compile time from the pointer's type.`,
      `If objects are ever deleted through a base pointer, the base class needs a public virtual destructor. Without one, the deletion is undefined behavior, and in practice the derived destructor never runs.`,
      `\`override\` and \`-Wnon-virtual-dtor\` turn both mistakes into compiler messages, and a test that counts destructor calls proves the fix.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `\`Base\` has a non-virtual \`name()\`, and \`Derived\` defines its own \`name()\`. For \`Base* p = new Derived; p->name();\`, which function runs, and when is that decided?`,
        answer: `\`Base::name\` runs. The compiler decides that at compile time, from the static type \`Base*\`. It's tempting to answer \`Derived::name\`, but that would be right only if \`Base::name\` were virtual.`,
      },
      {
        kind: 'scenario',
        question: `An agent's diff adds \`class IEngine { public: virtual int Scan(const char* path) = 0; };\` and stores engines in \`std::unique_ptr<IEngine>\`. What do you ask it to change, and which test proves the change?`,
        answer: `Ask for \`virtual ~IEngine() = default;\`. Each \`unique_ptr<IEngine>\` destroys its engine through the base type, so without a virtual destructor the derived part is never destroyed.

Prove it with a test where a derived engine's destructor increments a counter. Mark that destructor \`override\`, so the build breaks if the base destructor ever loses \`virtual\`.

The fix that looks close but fails is making only the derived destructor virtual. \`delete\` still calls \`~IEngine()\` directly.`,
      },
      {
        kind: 'transfer',
        question: `You add one virtual function to a small struct. The SDK copies that struct into shared memory so that a separate C program can read it. **Shared memory** is memory that two running programs can both read. What changes in the struct, and why can the C side break?`,
        answer: `Each object now carries a hidden vptr, usually at offset 0. An offset is a byte position counted from the start of the object, so offset 0 is its very first bytes. On x86-64 the struct grows by at least 8 bytes, or more if padding is added, as in the 4-to-16-byte example. Every field moves.

The C program still uses the old size and offsets, so it reads the wrong bytes. And the copied vptr means nothing in another process anyway.

A common wrong idea is that the whole vtable is stored in each object. Only the pointer is. The table exists once per class.`,
      },
    ],
    sources: [
      { title: 'cppreference: virtual function specifier', url: 'https://en.cppreference.com/w/cpp/language/virtual' },
      { title: 'cppreference: Destructors', url: 'https://en.cppreference.com/w/cpp/language/destructor' },
      { title: 'C++ Core Guidelines C.35: base class destructors', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-dtor-virtual' },
    ],
  },

  'language-stl': {
    minutes: 36,
    problem: `An agent writes a function that removes duplicate file hashes from a scan report. A **hash** here is a short fingerprint computed from a file's contents, so two identical files get the same hash. The agent keeps the hashes it has already seen in a \`std::vector<std::string> seen\`. For every file it calls \`std::find\`, a standard function that checks the elements one by one until one matches.

The test runs it on a 1,000-file **test fixture**. A test fixture is the prepared input data a test uses. The function finishes instantly. On a customer machine with 200,000 files, the report stalls.

The output is still correct. So what's wrong? The container choice. With a vector and \`std::find\`, the work grows with the square of the input size, and the square of 200,000 is enormous.`,
    sections: [
      {
        title: 'How work grows: a quick Big-O refresher',
        body: `Before you can choose a container, you need a way to say how much slower something gets as the input grows. That's what Big-O is for.

**Big-O** notation describes how the work grows with the number of elements, *n*, ignoring fixed costs. As in the coding basics lesson, O(n) means the number of steps grows in proportion to *n*, so a million elements take about a million steps. Here are the five you'll meet:

- **O(1)** stays flat: the same work for 10 elements or 10 million.
- **O(log n)** grows slowly. log₂ n is how many times you can halve *n*, which is about 20 for a million.
- **O(n)** grows in step with *n*: twice the elements, twice the work.
- **O(n log n)** grows a little faster than O(n). Good sorting algorithms cost this much.
- **O(n²)** grows with the square: twice the elements, four times the work.

Does this matter in real time, or only on paper? Here's one measurement. Search for a string that is missing from 1,000,000 strings. The measurement uses \`unordered_set\`, the hash set from the containers lesson, and the buckets from the hashing lesson.

- \`std::find\` on a \`vector\` compares it with all 1,000,000 elements. That's O(n).
- \`count\` on an \`unordered_set\` holding the same strings hashes it once. Then it compares it only with the few strings in the same bucket. That's O(1) on average.

Measured once in WSL with GCC 13 at \`-O2\`, the \`find\` took about 1 ms and the \`count\` about 0.3 µs. That's thousands of times less.`,
      },
      {
        title: 'The four containers you will see most',
        body: `The **STL**, short for Standard Template Library, is the common name for the containers and algorithms in the C++ standard library. A **container** is an object that holds other objects.

Three structures sit behind the common containers. Each one makes a different question cheap:

- A **contiguous array** stores elements side by side in one block of memory. Finding element *i* is simple arithmetic, but finding a value means checking elements one by one.
- A **hash table** is the structure inside the hash map and hash set from the containers lesson. It works out from each key which bucket to look in, so a lookup checks one bucket instead of everything.
- A **balanced search tree** keeps each key in its own small block of memory, called a node. Each node links to up to two nodes below it: one side leads to smaller keys, the other to larger ones. A lookup starts at the top and goes left or right at each node, so each step throws away about half of the remaining keys. That's O(log n) steps.

| Container | Structure | Find | Insert | Iteration order |
|---|---|---|---|---|
| \`std::vector<T>\` | contiguous array | O(n) scan; O(log n) if kept sorted | \`push_back\` amortized O(1); middle O(n) | insertion order |
| \`std::unordered_map<K, V>\` | hash table | average O(1), worst O(n) | average O(1), worst O(n) | unspecified |
| \`std::map<K, V>\` | balanced search tree | O(log n) | O(log n) | sorted by key |
| \`std::set<T>\`, \`std::unordered_set<T>\` | tree or hash table, keys only | O(log n) / average O(1) | same as find | sorted / unspecified |

You met maps, sets and key-value pairs in the containers lesson. \`std::map\` and \`std::set\` hold the same things as their unordered cousins, but they keep the keys sorted. In the table, \`T\` is the element type, \`K\` the key type and \`V\` the value type. **Iteration order** is the order in which a loop over the container visits its elements.

If you've used C#, \`vector\` is the counterpart of \`List<T>\`, a list that grows as you add items. And \`unordered_map\` is the counterpart of \`Dictionary<TKey, TValue>\`, a lookup from keys to values.

What does "amortized O(1)" mean in the table? You met **amortized** cost in the hashing lesson: most \`push_back\` calls are cheap, and the rare expensive one is spread over all the others. For a vector, here's when the expensive one happens. A vector's **capacity** is the number of elements its current block of memory can hold. When the vector is full, meaning its size has reached its capacity, the next \`push_back\` allocates a bigger block, moves every element across and frees the old block. GCC's and Clang's libraries double the capacity each time; MSVC's grows it 1.5 times. If you know the final size, \`reserve(n)\` allocates once, up front.

One last fact behind the table. GCC, Clang and MSVC all build \`std::map\` and \`std::set\` as a **red-black tree**. It's a balanced search tree that reshapes itself after inserts and erases, so the path from the top to any key stays close to log₂ n steps. The trees lesson shows how trees work in more depth.`,
      },
      {
        title: 'How a hash table gets average O(1), and when it does not',
        body: `You saw buckets and collisions in the hashing lesson. Here's the short version, plus two details that matter when you pick a container.

A hash function turns a key into a number, and it always gives the same number for the same key. The table uses that number to pick a bucket. A lookup then takes three steps: hash the key, go to that one bucket, and compare only the few elements inside it. The file hashes in the problem are the same idea applied to whole files: a short fingerprint computed from the contents.

Why does the table keep saying "average"? Because two things can break the average:

- **Collisions.** If many keys land in the same bucket, a lookup has to compare all of them. In the worst case every key collides, and a lookup is O(n).
- **Rehashing.** The **load factor** is the number of elements divided by the number of buckets. When it passes \`max_load_factor()\`, which is 1.0 by default, the table allocates more buckets and moves every element. That one insert costs O(n), but spread over all the inserts it still averages out to O(1) each. \`reserve(n)\` avoids it.

There's one more property of unordered containers, and it bites tests. Their iteration order depends on the hash function and the bucket count, and both differ between standard libraries. The standard promises no order at all. So your code and your tests must never depend on one.

Now the fix for the duplicate filter. It answers "seen before?" with a hash set, and keeps first-seen order in a vector:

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

\`seen.insert(h)\` returns two values bundled together in a \`std::pair\`. \`.first\` refers to the element in the set. \`.second\` is \`true\` if \`h\` wasn't there before and has just been added.

This version is O(n) on average. Compare that with \`std::find\` in a loop, which compares each hash with every earlier one. That's about n²/2 comparisons, or roughly 20 billion for 200,000 unique hashes.`,
      },
      {
        title: 'Big-O is not the whole cost',
        body: `Big-O ignores **constant factors**. A constant factor is the fixed cost of each single step. Sometimes it decides the winner.

Why would a vector scan ever beat a hash lookup? Because of the **cache**. The cache is a small, fast memory inside the processor. A vector keeps its elements next to each other, so one memory read brings several of them into the cache at once. In the common implementations, each element of a \`map\` or \`unordered_map\` is a separate heap allocation, a block of memory requested at run time. So lookups jump around memory. For a few dozen elements, scanning a vector often beats hashing a string. Measure before you swap one for the other.

So how do you choose? Look at the question the code asks:

- "Item *i*" or "every item": \`vector\`.
- "Have I seen this key?" over many keys: \`unordered_set\` or \`unordered_map\`.
- "Keys in sorted order" or "everything between A and B": \`map\` or \`set\`.

One trap catches almost everyone once. On either map type, \`m[key]\` silently inserts a default value when the key is missing, and returns it. So a line that only meant to look something up changes the map. Use \`find\`, or \`contains\` in C++20, to look without inserting.

C# behaves differently here, so your habits may mislead you. Reading a missing key from a \`Dictionary\` with \`dict[key]\` throws a \`KeyNotFoundException\` instead of adding anything.`,
      },
    ],
    example: {
      title: 'Fixing the duplicate filter',
      steps: [
        `**Input.** 200,000 hashes. The report must list each hash once, in the order it was first seen. The agent's version scans a vector with \`std::find\` for every hash.`,
        `**Count the work.** For unique hashes, the scan compares the first hash against 0 earlier entries, the next against 1, then 2, and so on. That adds up to about n²/2 comparisons. So doubling the input multiplies the time by four.`,
        `**Decide.** "Seen before?" is a lookup over many keys, so use an \`unordered_set\`. "First-seen order" needs a sequence, so the output stays a \`vector\`. Reserve both, so neither has to grow while it fills.`,
        `**Observe.** Time both versions at 25,000, 50,000 and 100,000 inputs. The \`std::find\` version roughly quadruples at each step. The hash-set version roughly doubles, which is what O(n) looks like.`,
      ],
      result: `Same output, linear cost.

Why not sort instead? A close alternative is \`std::sort\` followed by \`std::unique\`. \`std::unique\` removes duplicates that sit next to each other, so it needs sorted input. The pair is O(n log n) and needs no hash set. But sorting reorders the hashes, so it fails the first-seen-order requirement. \`std::set\` fails the same requirement, because it always iterates in sorted order.`,
    },
    agentMistake: `The usual pattern is a linear search inside a loop over another collection. As in the containers lesson, an iterator marks a position in a container. \`begin()\` is the first element, and \`end()\` is the position just past the last one.

\`std::find(first, last, value)\` takes two iterators. It returns the position of the first match, or \`end()\` if nothing matches:

\`\`\`cpp
for (const auto& file : files) {                        // n files
    if (std::find(allowList.begin(), allowList.end(),   // m entries, scanned each time
                  file.hash) != allowList.end()) {
        Skip(file);
    }
}
\`\`\`

That is O(n × m). It's fine for a 10-entry allow list and slow for a 100,000-entry one.

In review, find every \`std::find\`, \`std::count\` or hand-written search inside a loop. Then ask how large each collection can get on a real endpoint. While you're there, look for \`map[key]\` used as a lookup, and for tests that compare an \`unordered_map\`'s iteration order with a fixed string.`,
    verify: `- **Scaling test.** Time the function at n and at 2n with \`std::chrono::steady_clock\`, the standard clock for measuring elapsed time. O(n) roughly doubles, O(n log n) a little more than doubles, and O(n²) roughly quadruples. Take the median of several runs, because single timings are noisy.
- **Correctness test.** Check that duplicates are removed, that first-seen order is kept, and that empty input gives empty output.
- **Order-free assertions.** When code returns an unordered container, sort the result before comparing it, or compare it as a set.`,
    misconception: {
      claim: `\`unordered_map\` is always the fastest choice because its lookup is O(1).`,
      correction: `Its lookup is O(1) on average, and O(n) in the worst case. Every lookup also pays for hashing, plus a jump to a separate heap node. For small collections a vector scan often wins. And only \`map\` gives you sorted order and range queries, such as "everything between A and B".`,
    },
    recap: [
      `\`vector\` is contiguous, with amortized O(1) \`push_back\` and O(n) search. \`map\` and \`set\` are sorted, at O(log n). \`unordered_map\` and \`unordered_set\` average O(1), are O(n) in the worst case, and have no defined order.`,
      `A search inside a loop multiplies the two sizes. When the inner collection can grow large, use a hash set.`,
      `Prove complexity by timing n and 2n. Never let a test depend on an unordered container's iteration order.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `What does \`m[key]\` cost on a \`std::map\` with n entries, and what happens if \`key\` is not there?`,
        answer: `O(log n), because \`map\` is a balanced tree. If the key is missing, \`operator[]\` inserts it with a default value, so your "lookup" changes the map. Use \`find\` or \`contains\` to look without inserting. If you answered O(1), that's the average for \`unordered_map\`, not \`map\`.`,
      },
      {
        kind: 'scenario',
        question: `The SDK checks each API call against about 10 supported product IDs. Separately, a scan checks each of 2 million file hashes against a known-bad list of 500,000 hashes. Which containers do you pick?`,
        answer: `For 10 product IDs, a \`vector\` or array with a linear scan is fine, and often fastest. Hashing gains nothing at that size.

For the known-bad list, use an \`unordered_set\` reserved to 500,000 entries. Then each of the 2 million checks averages O(1).

A vector for both looks simpler, but it's the wrong call. The hash check could then cost up to 2 million × 500,000 comparisons.`,
      },
      {
        kind: 'transfer',
        question: `A unit test fills an \`unordered_map\` with findings, iterates it to build a report string and compares the string with an expected value. It passes on Linux CI and fails on the Windows build. Why, and what is the fix?`,
        answer: `The iteration order of an unordered container is unspecified. It depends on the hash function and the bucket count, and those differ between GCC's standard library and MSVC's. So the same data comes out in a different order. Sort the entries before building the string, or use \`std::map\` if the report should be sorted anyway.

You might suspect a data race or a compiler bug. Neither fits: the test is single-threaded, and both libraries are behaving correctly.`,
      },
    ],
    sources: [
      { title: 'cppreference: Containers library', url: 'https://en.cppreference.com/w/cpp/container' },
      { title: 'cppreference: std::unordered_map', url: 'https://en.cppreference.com/w/cpp/container/unordered_map' },
      { title: 'cppreference: std::vector', url: 'https://en.cppreference.com/w/cpp/container/vector' },
    ],
  },

  'language-lambdas': {
    minutes: 29,
    problem: `An agent adds a progress callback to a scan. \`RunQuickScan()\` registers \`[&](int pct) { lastPct = pct; }\`, where \`lastPct\` is a local variable. Then \`RunQuickScan()\` returns, while the engine keeps scanning on a worker thread.

Later the worker calls the callback, and the callback writes into a stack frame that no longer exists. Most runs look fine. Some crash, far away from the real bug.

The \`[&]\` at the front is the whole problem. This lesson explains what it means, and why it was the wrong choice here.`,
    sections: [
      {
        title: 'What a lambda is',
        body: `You've been passing lambdas to \`sort\` since the containers lesson. Now let's see what they really are.

A **lambda** is a small function written inline, without a name. You usually write one to hand to other code. C# has them too: \`x => x + 1\` is a function that adds 1.

A lambda can use variables from the function around it. Making an outside variable available to the lambda is called **capturing** it. A C++ lambda starts with a **capture list** in square brackets: \`[captures](parameters) { body }\`. The capture list says which outside variables the body may use, and how.

What does the compiler actually do with a lambda? It turns it into an unnamed class:

- Each captured variable becomes a **data member** of that class. A data member is a variable stored inside each object of the class.
- The body becomes the class's \`operator()\`. That's the function that runs when you call the object as if it were a function.
- The object created from that class is called a **closure**.

\`\`\`cpp
#include <iostream>

int main() {
    int limit = 10;
    auto tooBig = [limit](int n) { return n > limit; };   // copies limit (10)
    limit = 0;
    std::cout << tooBig(5) << '\\n';   // prints 0 (false): the copy still holds 10
}
\`\`\`

Changing \`limit\` afterwards made no difference. Why? Because the lambda behaves like this hand-written class, which holds its own copy:

\`\`\`cpp
struct TooBig {
    int limit;
    bool operator()(int n) const { return n > limit; }
};
\`\`\``,
      },
      {
        title: 'Capture by value or by reference',
        body: `For each variable, the capture list gives you a choice: copy it, or refer to the original.

| Capture | Meaning |
|---|---|
| \`[x]\` | copy \`x\` when the lambda is created |
| \`[&x]\` | refer to the original \`x\` |
| \`[=]\` / \`[&]\` | copy / refer to every local variable the body uses |
| \`[p = std::move(p)]\` | move into a new member: an init-capture, C++14 |
| \`[this]\` | copy the \`this\` pointer, not the object |

The last two rows need a word. An **init-capture** creates a new member of the closure and lets you initialize it however you like, for example by moving a value into it. \`this\` is the pointer to the object a member function is running on.

Copies come with a rule that surprises people. Captured copies are \`const\` inside the body. Assigning to one fails to compile with "assignment of read-only variable". You can mark the lambda \`mutable\` to allow it, but then the assignment changes only the lambda's own copy.

A reference capture is the risky one, because it keeps nothing alive. A local variable dies at the end of its **scope**. The scope is the \`{ }\` block where the variable was declared. The variable dies there even if a lambda that refers to it is still around. After that the reference **dangles**: it points at memory that no longer holds the variable.

Why does this surprise people coming from C#? A C# lambda always uses the original variable, never a copy, and C# keeps that variable alive for you. The part of .NET that does this is the **garbage collector**. It frees memory only once nothing can reach it anymore. So as long as the lambda exists, so does the variable. In C#, setting \`x\` to 2 after creating \`() => x\` makes the lambda return 2.

C++ has no garbage collector. That's why, in C++, the capture list is where you decide who keeps the data alive.

One more trap. Inside a member function, \`[=]\` also captures \`this\`. C++20 deprecates that implicit capture, but code using it still compiles. The lambda then holds a pointer to the object, not a copy of it, so it dangles if the object is destroyed first. That's true even though \`[=]\` looks like "copy everything".`,
      },
      {
        title: 'When a capture outlives what it refers to',
        body: `So when is a reference capture safe? When every call to the lambda finishes before the referenced object is destroyed.

Lambdas you pass to \`std::sort\` or \`std::find_if\` meet that rule. Those functions call the lambda only before they return, while your locals are still alive.

The rule breaks when the lambda can still be called after the variables it refers to are gone. That can happen when the lambda is returned, stored as a callback, run later by a timer, or run on another thread. A **callback** is a function handed to other code, for that code to call later. It's often stored in a \`std::function\`, a type that can hold anything callable.

You know threads, \`join()\` and \`detach()\` from the mutex lesson. One more word: a **thread pool** is a fixed set of worker threads that run queued tasks whenever one is free.

Here's the simplest dangling capture, with no threads at all:

\`\`\`cpp
#include <functional>

std::function<int()> MakeCounter() {
    int count = 0;
    return [&count] { return ++count; };   // count dies when MakeCounter returns
}
// Fix: return [count]() mutable { return ++count; };
\`\`\`

Build that with AddressSanitizer, the memory-error checker from the memory lessons, and call the returned counter. It reports the following (abridged). g++ 13 on Ubuntu checks for this by default; elsewhere you may need \`ASAN_OPTIONS=detect_stack_use_after_return=1\`.

\`\`\`
ERROR: AddressSanitizer: stack-use-after-return on address 0x7f3cc10000b0
READ of size 4 at 0x7f3cc10000b0 thread T0
    #0 0x55b32c0ab374 in operator() lam.cpp:5
\`\`\`

What if a callback really must share live state with its creator? Then capture a \`std::shared_ptr\` by value. Each copy of the lambda holds a share, so the state lives as long as the last copy of the lambda. If another thread touches that state, it still needs a mutex, or an atomic, which the atomics lesson explains.`,
      },
    ],
    example: {
      title: 'Fixing the progress callback',
      steps: [
        `**Input.** \`RunQuickScan()\` has a local \`int lastPct\` and registers \`[&](int pct) { lastPct = pct; }\`. The engine stores the callback and calls it from a worker thread. \`RunQuickScan()\` returns as soon as the scan starts.`,
        `**Ask when it runs.** The callback runs after \`RunQuickScan()\` has returned. By then \`lastPct\` is gone. So \`[&]\` hands the worker a dangling reference.`,
        `**Decide.** Give the state an owner that both sides share: \`auto progress = std::make_shared<std::atomic<int>>(0);\`, then register \`[progress](int pct) { progress->store(pct); }\`. The caller keeps its own copy of \`progress\` to read from. Why atomic? An atomic integer can safely be written by one thread and read by another. The atomics lesson explains how.`,
        `**Observe.** A test lets the registering function return, then has the worker report progress. Under AddressSanitizer with use-after-return checking on, the old code reports \`stack-use-after-return\` and the new code runs clean.`,
      ],
      result: `The lambda now owns a share of the state it writes, so its lifetime no longer depends on a stack frame.

Couldn't you just change \`[&]\` to \`[=]\`? That doesn't compile, because \`lastPct\` becomes a read-only copy. Adding \`mutable\` makes it compile, but then the callback updates its own private copy, and the caller never sees any progress.`,
    },
    agentMistake: `Agents reach for \`[&]\` because it always compiles. It's dangerous exactly when the lambda leaves the current scope:

\`\`\`cpp
void Engine::StartScan(const std::string& root) {
    std::string path = Normalize(root);
    std::thread([&] { Scan(path); }).detach();   // path, and this, may be gone first
}
\`\`\`

Two things can be gone before the thread uses them. \`path\` is destroyed when \`StartScan\` returns. And \`[&]\` also captured \`this\`, so that the lambda can call \`Scan\`. That means the thread can outlive the \`Engine\` object too.

In review, ask two questions of every lambda: where is it stored, and who calls it? If it is stored, returned, detached or sent to another thread, each reference capture needs a stated reason why the object outlives the lambda. Otherwise capture by value, as in \`[path]\`, and give the thread an owner that joins it.`,
    verify: `- Run your tests built with AddressSanitizer, with use-after-return checking on. That's the default for g++ 13 on Ubuntu; elsewhere set \`ASAN_OPTIONS=detect_stack_use_after_return=1\`. Then a dangling reference to a local is reported, instead of quietly reading stale memory. Use GCC or Clang on Linux, macOS or WSL.
- Write a test that calls the stored callback after the creating scope has ended. That's the moment the bug needs, so make it happen on purpose.
- For lambdas that run on threads, add ThreadSanitizer. Say a lambda captures, by reference, a local that the creating thread keeps changing, such as a loop counter. ThreadSanitizer, from the mutex lesson, reports that as a data race.`,
    misconception: {
      claim: `A C++ lambda keeps its captured variables alive, like a C# lambda.`,
      correction: `Only captured copies belong to the lambda. A reference capture is a plain reference, and the original still dies at the end of its scope.

C# keeps captured variables alive through its garbage collector. C++ has none, so the capture list is where you choose who owns the data.`,
    },
    recap: [
      `\`[x]\` copies \`x\` when the lambda is created. \`[&x]\` refers to the original, which must outlive every call.`,
      `Reference captures are fine for lambdas used immediately, as with algorithms like \`std::sort\`. They are dangerous for lambdas that are stored, returned, detached or run on another thread.`,
      `In a member function, \`[=]\` captures \`this\`, so it can dangle too. When a lambda must own its data, use a \`shared_ptr\` or an init-capture.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `\`int x = 1; auto f = [x] { return x; }; x = 2;\` What does \`f()\` return?`,
        answer: `1. \`[x]\` copied the value when the lambda was created, and later changes to \`x\` don't reach the copy. If you said 2, that's what \`[&x]\` would return.`,
      },
      {
        kind: 'scenario',
        question: `An agent writes \`pool.Post([&] { Report(result); });\` in a function where \`result\` is a local variable, and the function returns right after posting. Is it safe, and what do you change?`,
        answer: `It's unsafe. The pool may run the task after the function has returned, and by then \`result\` no longer exists. Move it into the lambda instead: \`[r = std::move(result)] { Report(r); }\`.

If \`Report\` is a member function, the lambda also captures \`this\`, so the object must outlive the task too.

Waiting for the task before returning would also be safe. But then posting it to a pool gains you nothing.`,
      },
      {
        kind: 'transfer',
        question: `A teammate proposes "never use \`[&]\`". Give a case where it is the right choice, and state the rule that separates safe from unsafe uses.`,
        answer: `Here's a case where \`[&]\` is right: \`std::sort(ids.begin(), ids.end(), [&](int a, int b) { return weights[a] < weights[b]; });\`, where \`weights\` is a large local vector. It's safe because \`std::sort\` calls the lambda only before it returns, and it avoids copying the vector.

The rule is about lifetimes. A reference capture is safe when the lambda's last call happens before the referenced object is destroyed.

A blanket ban sounds safer, but it's the wrong rule. It adds needless copies, and it still misses \`[=]\` capturing \`this\`.`,
      },
    ],
    sources: [
      { title: 'cppreference: Lambda expressions', url: 'https://en.cppreference.com/w/cpp/language/lambda' },
      { title: 'C++ Core Guidelines F.53: capture by value for non-local lambdas', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rf-value-capture' },
      { title: 'Clang: AddressSanitizer', url: 'https://clang.llvm.org/docs/AddressSanitizer.html' },
    ],
  },

  'language-templates': {
    minutes: 28,
    problem: `An agent adds \`std::sort(findings.begin(), findings.end());\` to the report code. The build fails with 78 lines of output, and they start in \`predefined_ops.h\`, a file you have never opened. The agent's next attempt adds casts and an extra \`#include\`. The error stays.

Errors like this look frightening, and agents often flail at them. But they follow a pattern. Your goal is to find, in about a minute, which line of your own code caused the error and what the type is missing.`,
    sections: [
      {
        title: 'A template is a blueprint',
        body: `Why does a mistake in your \`std::sort\` call show up in a library file? To see why, you need to know what a template is.

A **template** is code with a type left as a parameter. You write it once, and the compiler generates a real function or class for each type you use it with. That generating step is called **instantiation**. Think of the template as a blueprint, and each instantiation as a house built from it.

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

How did the compiler know \`T\` is \`int\`? It worked it out from the argument you passed. That's called **template argument deduction**.

Templates aren't only functions. \`std::vector<T>\` is a **class template**, which is a class with a type parameter. So \`std::vector<int>\` is one instantiation of it, one house built from the vector blueprint.

Now look at what the body quietly needs from \`T\`. It must be copyable, and it must support \`<\`. The **signature** says neither. The signature is the function's first line: its name, parameter types and return type.

Here's the catch. In a classic C++ template, what the body needs from \`T\` is checked only when the template is instantiated with a real type. So a missing operation is discovered deep inside the template, often in a standard library header. In the blueprint picture, nobody checks what the blueprint needs from your materials until a house is built. The inspector then reports the problem in the room where it showed up, not at the order where you supplied the wrong materials. The picture stops fitting in C++20, which lets you write requirements onto the blueprint itself. The last section shows how.

C# generics, C#'s version of type parameters, work the other way round. A generic method is checked once, when it is written. So \`best < x\` on a \`T\` is error CS0019, unless the method declares that \`T\` can be compared.

There's one more consequence. The compiler needs a template's body for every instantiation, so templates live in headers. For an SDK, that means template code in a public header is compiled into the customer's program, by the customer's compiler.`,
      },
      {
        title: 'Reading the error from inside a template',
        body: `Here's the real start of GCC 13's output for sorting a struct that has no \`<\` (abridged):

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

It looks like noise, but you only need four things from it. Read it in this order:

1. **The first \`error:\` line** says what failed. Here: there is no \`operator<\` for two \`Finding\` objects.
2. **The "required from here" line** points into your own file. It sits at the bottom of the **instantiation stack**. That's the chain of templates, each one using the next, that led to the error. Here it is \`sortf.cpp:11\`, the \`std::sort\` call.
3. **The \`[with ... = ...]\` text** names the types. \`Finding*\` tells you the elements are \`Finding\`.
4. **Ask which requirement the type doesn't meet.** \`std::sort\`, \`std::map\` and \`std::set\` need \`<\`, or a comparator that you pass. A **comparator** is a function that says whether one element comes before another. \`std::unordered_map\` and \`std::unordered_set\` need \`std::hash<T>\` and \`==\`.

There's a subtlety in step 4. Algorithms also have requirements on the iterators they receive. An **iterator** is an object that marks a position in a container, such as \`findings.begin()\` or \`findings.end()\`. So the missing operation may belong to the iterator type instead of the element type. The last check in this lesson shows a case.

Why so long for one mistake? Partly because the full output repeats this error three times, once for each place inside \`std::sort\` that compares elements. So one fix removes all three.

Other compilers word the chain differently. Clang says "in instantiation of ... requested here", and MSVC says "see reference to function template instantiation". The reading order is the same.`,
      },
      {
        title: 'Concepts move the error to your line (C++20)',
        body: `Wouldn't it be better if the error pointed at your call in the first place? That's what concepts do.

A **concept** is a named requirement on a type, checked where the template is called. It works by asking whether the needed expressions, such as \`a < b\`, compile for that type. For example, \`std::totally_ordered<T>\` requires \`<\`, \`>\`, \`<=\`, \`>=\`, \`==\` and \`!=\`:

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

Why does it name \`==\` first, when the problem seemed to be \`<\`? Because \`totally_ordered\` includes equality too, and \`Finding\` has neither.

Before C++20, a \`static_assert\` inside the template gives a similar early check. A \`static_assert\` is a condition the compiler evaluates. When the condition is false, it fails the build with your message.

For the interview, the skill that matters is reading these errors. Writing your own concepts can come later. When a template's errors are hard to read, ask the agent to add a constraint.`,
      },
    ],
    example: {
      title: 'Fixing the sort error',
      steps: [
        `**Input.** \`struct Finding { std::string path; int severity; };\` and \`std::sort(findings.begin(), findings.end());\` on line 11 of \`report.cpp\`. The build prints 78 lines.`,
        `**Read.** The first \`error:\` line says "no match for 'operator<' (operand types are 'Finding' and 'Finding')". "Required from here" points to line 11. So \`std::sort\` doesn't know how to order two findings.`,
        `**Decide.** The report wants the most severe findings first. Say exactly that, with a comparator at the call: \`std::sort(findings.begin(), findings.end(), [](const Finding& a, const Finding& b) { return a.severity > b.severity; });\``,
        `**Observe.** It compiles, and a test with severities 2, 5, 1 expects the order 5, 2, 1.`,
      ],
      result: `The error named one missing operation, and the fix supplies that operation right where it's used.

What about adding a global \`operator<\` that compares only \`severity\`? It compiles, but now \`<\` means "less severe" everywhere in the program. Suppose someone later writes a \`std::set<Finding>\`. A set treats two findings as the same element when neither is less than the other. So two different files with equal severity collapse into one entry, and a finding disappears from the report.`,
    },
    agentMistake: `Faced with a long template error, agents tend to guess. They add casts or includes, switch the container, or wrap the call in another template, then rebuild and see what happens. Each guess can create a new error, further from the cause. A worse "fix" makes the error vanish by changing what the code means, like the severity-only \`operator<\` above.

In review, ask for three facts before accepting a fix:

1. the first \`error:\` line,
2. the line in our code from the instantiation stack,
3. the type the template received.

Then check that the change supplies the missing operation for that type, and changes nothing else.`,
    verify: `- Reproduce the error in a small file on Compiler Explorer (https://godbolt.org), and compile it with GCC, Clang and MSVC side by side. One of them often states the problem more plainly.
- If the instantiation stack is cut short and your own line is missing, add \`-ftemplate-backtrace-limit=0\` (GCC and Clang).
- Turn a type requirement into a compile-time test. It fails the build as soon as the type stops meeting the requirement:

\`\`\`cpp
#include <concepts>
#include "finding.h"

static_assert(std::copyable<Finding>);
static_assert(std::equality_comparable<Finding>, "Finding needs == for unordered_set");
\`\`\``,
    misconception: {
      claim: `The bug is in the standard library, because that is where the error points.`,
      correction: `The error is reported where the failing operation is written, and that's inside the library template. The cause is almost always the type or the arguments you passed. Follow the instantiation stack back to your own file.`,
    },
    recap: [
      `A template is instantiated once per type, and its requirements on that type are checked only then. That's why the errors surface inside library headers.`,
      `Read the first \`error:\` line, then the "required from here" line in your code, then the \`[with ... = ...]\` types. Then ask which operation the type lacks.`,
      `C++20 concepts and \`static_assert\` move the check to the call, and they can also serve as compile-time tests.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `In a GCC template error, which line shows where your own code triggered the problem?`,
        answer: `The "required from here" line at the bottom of the instantiation stack, which points into your file. The first \`error:\` line says what failed, but its location is usually inside the library header. Editing at that header location is the tempting wrong move.`,
      },
      {
        kind: 'scenario',
        question: `\`std::unordered_set<Finding> seen;\` fails with "use of deleted function 'std::hash<Finding>::hash()'" among other errors. What is missing, and is switching to \`std::set<Finding>\` a fix?`,
        answer: `An unordered set needs a hash for its element type, and \`==\` to compare elements. \`Finding\` has neither, so \`std::hash<Finding>\` is unusable, and GCC reports its constructor as deleted. Provide a hasher, for example one that combines the hashes of \`path\` and \`severity\`, plus an \`operator==\`.

Switching to \`std::set<Finding>\` is not a fix. A set needs \`operator<\`, which \`Finding\` also lacks, so you would only get a different error.`,
      },
      {
        kind: 'transfer',
        question: `\`std::sort(values.begin(), values.end());\` on a \`std::list<int>\` fails with "no match for 'operator-' (operand types are 'std::_List_iterator<int>' and 'std::_List_iterator<int>')". \`int\` supports \`<\`. Which requirement fails?`,
        answer: `\`std::sort\` needs **random-access iterators**. Those are positions you can subtract and jump between, as in \`last - first\`. A list's iterators can only move one node at a time, so the subtraction inside \`sort\` doesn't exist for them. Use \`values.sort()\`, the list's own member function.

Adding an \`operator<\` won't help. The iterator type failed here, not the element type.`,
      },
    ],
    sources: [
      { title: 'cppreference: Templates', url: 'https://en.cppreference.com/w/cpp/language/templates' },
      { title: 'cppreference: Constraints and concepts', url: 'https://en.cppreference.com/w/cpp/language/constraints' },
      { title: 'cppreference: std::sort', url: 'https://en.cppreference.com/w/cpp/algorithm/sort' },
    ],
  },

  'language-libraries': {
    minutes: 35,
    problem: `A vendor builds your SDK into their VPN client. On their test machines it works. On a customer's PC, the client refuses to start: "The code execution cannot proceed because scanner.dll was not found."

The vendor asks whether they should link the SDK statically instead. What do you tell them? To answer, you need to know what each kind of library is, and what the operating system does when the app starts.`,
    sections: [
      {
        title: 'Static and dynamic libraries',
        body: `A **library** is compiled code packaged for other programs to use. As the build lesson showed, the compiler turns each \`.cpp\` file into an **object file**, and the **linker** joins object files into an executable.

A C++ library holds finished machine code for one CPU and one operating system. The functions it makes available to other programs are its **exports**. A DLL lists its exports by name and address only. It carries no description of their parameter types.

That's different from the \`.dll\` files your C# projects produce, even though they share the extension. A .NET DLL holds .NET code plus a full description of every type, and the .NET runtime turns that into machine code while the program runs. A C++ DLL is already machine code, and its export list has no type descriptions like that. At most, a C++ export's name can encode its parameter types, as the last section shows.

Libraries come in two kinds:

- A **static library** is an archive: one file bundling many object files. It's \`.lib\` with MSVC and \`.a\` on Linux and macOS. The linker copies the parts the app uses into the executable, so at run time there is no separate file.
- A **dynamic library**, also called a **shared library**, is a separate file that the operating system loads into the running program, at start-up or later on request. It's \`.dll\` on Windows, \`.so\` on Linux and \`.dylib\` on macOS. Several running programs can share one copy of its code in memory.

A running program is called a **process**. You'll see that word a lot below.

Here's a detail that confuses people. On Windows, a DLL usually comes with an **import library**, which is also a \`.lib\` file. It holds no code, only the names the DLL exports. That's enough for the linker to record "this app needs \`scanner_scan_file\` from \`scanner.dll\`".

| | Static (\`.lib\`/\`.a\`) | Dynamic (\`.dll\`/\`.so\`/\`.dylib\`) |
|---|---|---|
| Code bound | at link time, into the app | at load time or later |
| Shipped to users | only the app | the app plus the library file |
| An SDK fix reaches users | after the vendor relinks and re-ships | by replacing the library file, if the ABI (the binary contract, next lesson) is unchanged |
| Build settings must match | yes: a compatible compiler version, MSVC runtime \`/MD\` or \`/MT\`, Debug or Release | only across the public interface |

The last row needs explaining:

- The MSVC **runtime** is Microsoft's own library of standard C and C++ functions. \`/MD\` uses it from a DLL, and \`/MT\` copies it into the program.
- On MSVC, linking objects built with \`/MD\` and \`/MT\`, or Debug and Release, fails with \`LNK2038: mismatch detected\`.
- Compiler versions matter too. A **toolset** is the compiler, linker and libraries of one Visual Studio version. MSVC 2015 to 2022 can mix static libraries only when the app's toolset is at least as new as the one that built the library.

That's one reason SDKs shipped as static libraries often come in several variants.`,
      },
      {
        title: 'What happens when an app loads a DLL or .so',
        body: `So what actually happens between starting the app and \`main\` running? First, three words you'll need:

- The **loader** is the part of the operating system that starts a program and brings in its libraries.
- An **environment variable** is a named setting that the operating system passes to every program it starts. \`PATH\` and \`LD_LIBRARY_PATH\` are examples.
- A **symbol** is the name under which compiled code records a function or variable.

Now the steps:

1. **Link time.** The linker writes the library's name, and the names of the functions used, into the executable.
2. **Start.** The loader searches for each listed library. Windows searches the app's own folder, system folders and others, in a documented order. On Linux the loader is a program called \`ld.so\`. It checks the \`LD_LIBRARY_PATH\` environment variable and folders written into the executable itself, then the system folders. In build files you'll see a stored folder list called an RPATH, which is searched before \`LD_LIBRARY_PATH\`, or a RUNPATH, which is searched after it.
3. **Map and resolve.** The loader maps the file into the process's memory, so that its code and data appear at addresses the process can use. Then it fills in a table of addresses, so that each imported call reaches the right code. On Windows that table is the import address table. On Linux two tables called the GOT and the PLT do the same job, and they're often filled in on the first call.
4. **Initialize.** The loader runs the library's start-up code, such as constructors of global objects. On Windows that includes the DLL's \`DllMain\` function.
5. **Fail.** A missing file stops the process before \`main\` runs. On Linux it prints \`error while loading shared libraries: libscanner.so.2: cannot open shared object file: No such file or directory\`. A missing function gives "entry point not found" on Windows, or \`undefined symbol\` on Linux.

Does an app have to load every library at start-up? No. It can also load one while it runs, with \`LoadLibrary\` and \`GetProcAddress\` on Windows, or \`dlopen\` and \`dlsym\` on Linux and macOS. Then it can handle a missing file gracefully. Plugins work this way.

The search order also matters for security. Suppose a program loads a DLL by its bare name, and an attacker can write to a folder that is searched earlier. Then the attacker's DLL runs inside the program. This is called **DLL search-order hijacking**, and endpoint security products are a common target.`,
      },
      {
        title: 'Exporting functions from the SDK',
        body: `How does a function end up in the export list? Linux and Windows disagree on the default, and that difference causes real bugs.

On Linux, GCC and Clang export every non-\`static\` function from a \`.so\`, unless you build with \`-fvisibility=hidden\`. On Windows, nothing is exported unless you mark it. So SDK headers usually define a macro like this:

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

Let's read it from the top. Every compiler that targets Windows defines \`_WIN32\`. The SDK's own build also defines \`SCANNER_BUILDING_DLL\`, for example in its CMake file, and a vendor's build doesn't. So on Windows, \`SCANNER_API\` becomes \`__declspec(dllexport)\` while you build the DLL, which puts the function in the export list. In the vendor's app it becomes \`__declspec(dllimport)\`, which tells their compiler the function lives in a DLL. On Linux and macOS it becomes a GCC and Clang attribute that keeps the function exported even when you build with \`-fvisibility=hidden\`.

What's the \`extern "C"\` for? It turns off C++ **name mangling**. Name mangling is the compiler's way of encoding namespaces and parameter types into the symbol name. A **namespace** is a named group of names, such as \`scanner::\`. So \`int scanner::version()\` becomes \`_ZN7scanner7versionEv\` with GCC, and \`?version@scanner@@YAHXZ\` with MSVC.

A plain C name such as \`scanner_version\` is the same for every compiler. So any compiler, and other languages too, can find it.

C# is one of those other languages. It calls a DLL function through P/Invoke. **P/Invoke** is a C# declaration that names the DLL and the function. .NET looks the function up by that exact name, and if the DLL doesn't export it, the call fails with \`EntryPointNotFoundException\`.

In CMake, the same sources become either kind of library: \`add_library(scanner STATIC ...)\` or \`add_library(scanner SHARED ...)\`.`,
      },
    ],
    example: {
      title: 'Answering the vendor',
      steps: [
        `**Inputs.** The vendor uses an older MSVC version than you, with the static runtime (\`/MT\`). They want SDK security fixes without rebuilding their product each time.`,
        `**Decide.** A static library would have to be built with a toolset no newer than theirs, and with \`/MT\`. And every fix would need them to relink and re-ship. A DLL with a C interface avoids both, as long as you keep its ABI stable. A C interface here means \`extern "C"\` functions that use only plain types.`,
        `**Diagnose the start-up failure.** \`dumpbin /dependents vpnclient.exe\` lists \`scanner.dll\`. The installer had put the DLL in a folder outside the search path. Installing it next to \`vpnclient.exe\` makes the client start.`,
      ],
      result: `The vendor ships \`scanner.dll\` in its own application folder, and later fixes are a file replacement.

Why not just copy \`scanner.dll\` into \`C:\\Windows\\System32\`, or add its folder to \`PATH\`? The client starts, but it's a trap. Every product on the machine now shares one copy, and another vendor's installer can overwrite it with an incompatible version. And a user-writable folder on \`PATH\` invites search-order hijacking.`,
    },
    agentMistake: `A cross-platform SDK sets a specific trap. The agent adds a public function and forgets \`SCANNER_API\`:

\`\`\`cpp
// scanner_api.h
extern "C" SCANNER_API int scanner_version(void);
extern "C" int scanner_reset(void);   // new, no export macro
\`\`\`

Linux CI passes, because GCC exports every function by default. Then every Windows consumer fails to link with \`LNK2019: unresolved external symbol scanner_reset\`.

A related slip is switching \`add_library(scanner STATIC ...)\` to \`SHARED\` with no export macros at all. MSVC then builds a DLL that exports nothing and writes no import library. Consumers fail with \`LNK1104: cannot open file 'scanner.lib'\`.

In review, check every new public declaration for the export macro. And build the Linux library with \`-fvisibility=hidden\`, so Linux catches the same mistake.`,
    verify: `- **What a library exports:** \`dumpbin /exports scanner.dll\` (MSVC tools), \`nm -D --defined-only libscanner.so\` (Linux), \`nm -gU libscanner.dylib\` (macOS).
- **What an app needs at start-up:** \`dumpbin /dependents app.exe\`, \`ldd ./app\` (Linux), \`otool -L app\` (macOS).
- **A consumer smoke test in CI.** A **smoke test** is a quick check that the basics work at all. On every OS, install the SDK package the way a vendor receives it. Build a tiny separate app against only the installed headers and libraries, and run it. This catches missing exports, files missing from the package and wrong search paths. The SDK's own tests miss all three, because they link the build tree directly.
- **An export list diff.** Save the export list of the last release, and fail CI when a symbol disappears.`,
    misconception: {
      claim: `A \`.lib\` file is always a static library.`,
      correction: `On Windows, a \`.lib\` can be either of two things: a static library with real code, or an import library with only the names a DLL exports. How do you tell which? If the app needs a \`.dll\` at run time, the \`.lib\` it linked was an import library.`,
    },
    recap: [
      `A static library is copied into the app at link time. A dynamic library is a separate file that the loader finds, maps and connects, at start-up or on request.`,
      `Windows exports a function only when it is marked \`__declspec(dllexport)\`. Linux exports everything unless you hide it. So test exports on both.`,
      `Shipping a DLL lets fixes reach vendors without relinking. That's exactly why the SDK's ABI must stay stable across versions.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `The SDK ships as a static library. Which SDK file must be present on the customer's PC when the vendor's app runs?`,
        answer: `None. The linker copied the SDK's code into the vendor's executable. You might think of the \`.lib\` or \`.a\` file, but that's needed only at link time, on the vendor's build machine.`,
      },
      {
        kind: 'scenario',
        question: `A security fix in the SDK must reach 50 vendor products within a week, and most vendors cannot rebuild that fast. Which delivery form helps, and what condition must the fix meet?`,
        answer: `A dynamic library. Vendors, or their updaters, can replace \`scanner.dll\` or \`libscanner.so\` without relinking. That works only if the new library keeps the old ABI: the same exported names, struct layouts and function signatures.

A static library is the wrong choice here, because every vendor would have to relink and re-ship.`,
      },
      {
        kind: 'transfer',
        question: `Linux CI is green. The Windows consumer build fails with "unresolved external symbol scanner_reset" after an agent added that function. Why only Windows, and how do you make Linux catch it next time?`,
        answer: `The declaration lacks \`SCANNER_API\`, so MSVC never exported it. GCC on Linux exports every function by default, so Linux never noticed. Add the macro. Then build the Linux library with \`-fvisibility=hidden\`, so only marked functions are exported there too, and the Linux consumer test fails the same way next time.

Blaming the MSVC linker or the CMake file is a tempting wrong diagnosis. The linker is right: the symbol really isn't exported.`,
      },
    ],
    sources: [
      { title: 'Microsoft Learn: Create C/C++ DLLs in Visual Studio', url: 'https://learn.microsoft.com/en-us/cpp/build/dlls-in-visual-cpp' },
      { title: 'Microsoft Learn: Dynamic-link library search order', url: 'https://learn.microsoft.com/en-us/windows/win32/dlls/dynamic-link-library-search-order' },
      { title: 'CMake: add_library', url: 'https://cmake.org/cmake/help/latest/command/add_library.html' },
    ],
  },

  'language-abi': {
    minutes: 36,
    problem: `An agent is asked to tidy the SDK's public header. It sees \`struct Status { int version; int flags; }\` and inserts a new \`count\` field next to \`version\`, because the two "belong together". The SDK's own tests pass.

After the release, a vendor app that was built against the old header loads the new DLL, and it reads wrong flag values. Nothing crashed. Nothing failed to compile. So what changed? The binary contract between the two programs.`,
    sections: [
      {
        title: 'Two contracts: API and ABI',
        body: `Two contracts sit between the SDK and a vendor's app, and the compiler checks only one of them.

- The **API**, short for application programming interface, is the source-level contract. It's the names, types and signatures that code compiles against.
- The **ABI**, short for application binary interface, is the machine-level contract between two separately built binaries.

What's in the ABI? Struct sizes, field offsets, how arguments are passed, symbol names, vtable slot order and how exceptions travel. A field's **offset** is its byte position, counted from the start of the struct.

Why does the difference matter so much? An SDK shipped as a DLL is **backward compatible** when an app built against version 1 still works with version 2, without being rebuilt. That needs ABI compatibility. And a successful compile proves nothing about it, because the old app is never compiled again.

| Change to a public header | Source still compiles? | Old binaries still work? |
|---|---|---|
| Add a new \`extern "C"\` function | yes | yes |
| Rename a struct field | no | yes (layout unchanged) |
| Insert a field in the middle of a struct | yes | **no** |
| Append a field to a struct the app allocates | yes | **no**, unless the struct carries its version or size |
| Add a virtual function to an exported class | yes | **no**, in general |
| Change a parameter type of a C++ function | usually | **no**, the mangled name changes |
| Renumber an enum value or \`#define\` constant | yes | **no**, the old value is compiled into the app |

Two words from the last row. An **enum** is a set of named integer constants. \`#define\` gives a name to a value before compiling. Either way, the app's machine code contains the number, not the name.`,
      },
      {
        title: 'Struct layout is baked into the app',
        body: `Why does inserting a field break old apps, when renaming one doesn't? Because of what the compiler writes into the app. When the app reads \`s.flags\`, the compiler emits "read 4 bytes at offset 4 from the start of \`s\`". That number stays in the app's machine code.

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

Now let's walk through what goes wrong. Suppose the app calls \`scanner_get_status(&s)\` with an 8-byte \`Status\` on its stack.

1. The 2.0 DLL writes 12 bytes. So 4 bytes land past the end of the app's struct, on top of whatever the app keeps there.
2. The app then reads offset 4. It gets \`count\`, and believes it is \`flags\`.

This is undefined behavior, and there's no guaranteed crash to warn you.

So how can a layout change safely? There are three patterns:

- **Append only.** Add new fields at the end. Never reorder or remove.
- **Version or size first.** The caller sets \`s.version = 1\`, or \`s.size = sizeof(s)\`, before the call. The library then writes only the fields that version has. Windows APIs do this widely, for example \`STARTUPINFO.cb\`. It works only if the library actually checks the field.
- **Opaque handle.** A **handle** is a pointer the app holds but never looks inside. That's why it's called opaque. The header only names the struct, with \`typedef struct scanner_status scanner_status;\`, and lists no fields. So the app can't read fields directly. It calls functions the DLL exports, such as \`scanner_status_flags(const scanner_status*)\`. The layout lives only inside the DLL, so it can change freely. C++ classes use the same idea under the name **pimpl**, short for pointer to implementation.`,
      },
      {
        title: 'Classes, virtual functions and standard types at the boundary',
        body: `Structs aren't the only thing baked into the app. C++ classes add more ways to break it:

- **Virtual functions.** As the virtual functions lesson showed, a virtual call means "call slot *n* of the vtable", with *n* fixed when the app was compiled. Insert \`Pause()\` between \`Start()\` and \`Stop()\`, and an old app calling \`Stop()\` runs \`Pause()\`. Even appending at the end breaks apps that derive from the class. Their vtables were built from the old header, so they have no slot for the new function. When the new SDK calls it on a vendor's object, it reads past the end of that vtable and jumps to whatever address sits there.
- **Data members.** Adding a member changes \`sizeof\`. So an app that creates the object on its stack, or with \`new\`, allocates too few bytes.
- **Standard library types.** The layouts of \`std::string\` and \`std::vector\` depend on the standard library and its settings. MSVC's Debug and Release layouts differ, and GCC 5 changed the layout of \`std::string\`. Passing them across a DLL boundary ties every vendor to your exact toolchain, meaning the same compiler, linker and standard library.

That's why many SDKs expose a **C interface**. A C interface uses only \`extern "C"\` functions, plain structs, opaque handles and error codes. The structs use fixed-width fields such as \`int32_t\`, which is exactly 32 bits on every platform. A thin C++ wrapper can sit on top in a header, and it compiles into the vendor's own app.`,
      },
    ],
    example: {
      title: 'Reviewing the "tidy-up"',
      steps: [
        `**Input.** The diff changes \`include/scanner/status.h\` from \`{ int version; int flags; }\` to \`{ int version; int count; int flags; }\`. SDK 1.0 shipped as a DLL with the old header.`,
        `**Check.** The file is under \`include/\`, so it's public. \`flags\` moves from offset 4 to 8, and \`sizeof\` grows from 8 to 12. Old apps keep the old numbers, so the change breaks them.`,
        `**Decide.** Append \`count\` after \`flags\`. And have the DLL write \`count\` only when the caller's \`version\` is 2 or higher.`,
        `**Observe.** A layout test that froze the 1.0 layout fails to compile on the original diff, with "static assertion failed", and passes on the fix. An old-consumer test passes too. That's an app built against the 1.0 header and run against the new DLL, and it reads the right \`flags\`.`,
      ],
      result: `Old apps still find \`flags\` at offset 4, and they receive only the 8 bytes they allocated.

Isn't appending enough on its own? No. If you append \`count\` without the version check, the old offsets survive, but the DLL still writes 12 bytes into an old app's 8-byte struct. That overwrites whatever lies after it.`,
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

Every one of these compiles and passes the SDK's own tests. Why? Because those tests are rebuilt with the new header, so they see the new layout too.

In review, treat any change under the public include directory as an ABI change until shown otherwise. Expect the layout test and the export list to change only on purpose.`,
    verify: `- **Freeze the layout in a test**, compiled in CI on every platform you ship. Use fixed-width types in public structs, so the numbers match everywhere. A plain \`long\`, for example, is 4 bytes on 64-bit Windows and 8 on 64-bit Linux.

\`\`\`cpp
#include <cstddef>
#include "scanner/status.h"

// Layout of Status as shipped in SDK 1.0. Never edit these numbers.
static_assert(offsetof(Status, version) == 0);
static_assert(offsetof(Status, flags) == 4);
static_assert(sizeof(Status) >= 8);
\`\`\`

- **Old-consumer test.** Keep a small app built against the previous release's header, and run it against the new library in CI.
- **ABI diff tools on Linux.** libabigail's \`abidiff old/libscanner.so new/libscanner.so\` compares two shared libraries using their debug information. It reports changed types, changed sizes and removed symbols. abi-compliance-checker, used with abi-dumper, produces a similar report. Both are built around ELF, the binary file format of Linux. On Windows, rely on the layout test, the old-consumer test and a diff of \`dumpbin /exports\`.`,
    misconception: {
      claim: `If the SDK still compiles and its tests pass, the new version is compatible.`,
      correction: `Compiling checks the API against the new header. But vendor apps were compiled against the old header, and they are not rebuilt. They keep the old sizes, offsets, vtable slots and constant values. Only a test that runs an old binary, or one that freezes the old layout, checks the ABI.`,
    },
    recap: [
      `The ABI is the binary contract: the sizes, offsets, vtable slots, symbol names and constant values compiled into the vendor's app.`,
      `Inserting or reordering fields, adding virtual functions and renumbering constants break old apps silently. Append-only structs, version or size fields and opaque handles keep them working.`,
      `Prove it with \`static_assert\` on \`sizeof\` and \`offsetof\`, an old-consumer test, and \`abidiff\` on Linux.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `SDK 1.0 has \`struct Status { int version; int flags; }\`. SDK 2.0 inserts \`int count\` between the two fields. An app built against 1.0 reads \`s.flags\` after calling the 2.0 DLL. Which value does it get?`,
        answer: `It gets the value at offset 4, which in 2.0 is \`count\`. The app's machine code still says "flags is at offset 4". You might expect a compile or load error, but nothing is recompiled or checked, so the wrong value arrives silently.`,
      },
      {
        kind: 'scenario',
        question: `Product wants a timeout in \`ScanOptions { int32_t version; int32_t flags; }\` without breaking 1.0 apps. Give a safe design and explain why 1.0 apps keep working.`,
        answer: `Append \`int32_t timeout_ms\` after \`flags\` and define layout version 2. The DLL reads \`timeout_ms\` only when \`version >= 2\`, and uses a default otherwise. Old apps pass version 1 and an 8-byte struct, so the DLL never reads past the end. An opaque options handle with \`scanner_options_set_timeout()\` is equally safe.

The tempting wrong design inserts the field before \`flags\` and bumps \`version\`. Unless the DLL also keeps and checks the old layout, it reads old apps' \`flags\` from the wrong offset.`,
      },
      {
        kind: 'transfer',
        question: `An exported interface is \`struct IScanner { virtual int Start() = 0; virtual int Stop() = 0; };\`. An agent inserts \`virtual int Pause() = 0;\` between them. An old app calls \`Stop()\` on an object from the new DLL. What runs, and how do you add \`Pause\` safely?`,
        answer: `\`Pause()\` runs. The old app calls slot 1, which held \`Stop\` when the app was compiled and now holds \`Pause\`. Virtual calls go by slot number, never by name.

To add \`Pause\` safely, add a new interface instead, such as \`IScanner2\` with \`Pause\`, returned by a new creation function. Leave \`IScanner\` untouched.

Appending \`Pause\` at the end looks safe, but it isn't. It still breaks vendors who implement \`IScanner\` themselves, because their vtables have no slot for it.`,
      },
    ],
    sources: [
      { title: 'Microsoft Learn: Portability at ABI boundaries', url: 'https://learn.microsoft.com/en-us/cpp/cpp/portability-at-abi-boundaries-modern-cpp' },
      { title: 'cppreference: offsetof', url: 'https://en.cppreference.com/w/cpp/types/offsetof' },
    ],
  },

  'language-errors': {
    minutes: 33,
    problem: `A vendor writes their endpoint agent in C, and it calls \`scanner_scan_file()\` from your DLL. A recent agent-written change inside the SDK calls a function that throws a C++ exception when a file is locked.

The exception leaves your \`extern "C"\` function and enters C code, which has no idea what a C++ exception is. The vendor's process ends. Their support team sees a crash in your DLL, so as far as they can tell, your SDK crashed their product.`,
    sections: [
      {
        title: 'How an exception travels',
        body: `An **exception** is a way to report an error by jumping out of the normal flow of the code. \`throw\` stops the current function. Control then jumps to the nearest enclosing \`catch\` block that accepts that exception's type. C#'s \`throw\`, \`try\` and \`catch\` work the same way, so this part should feel familiar.

But what happens to all the functions in between? You need two words to answer that. The **call stack** is the chain of function calls currently in progress. Each of those calls has its own **frame**, which is the memory holding that call's local variables.

On the way to the \`catch\`, the runtime **unwinds** the call stack. It leaves each frame in turn, and runs the destructors of that frame's local objects as it goes. That's how RAII cleans up. RAII is the pattern from the memory lessons that ties cleanup to a destructor. It's also why C++ needs no \`finally\` block.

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

With GCC 13 this prints \`bad input: stoi\`. Each standard library chooses its own message text, so don't rely on the exact words.

Two rules matter later in this lesson:

- If an exception leaves a function marked **\`noexcept\`**, the program calls \`std::terminate\` and ends. \`noexcept\` is a promise that the function won't throw.
- Destructors are \`noexcept\` by default. So a destructor that lets an exception escape also ends the program.

One more fact sets up the next section. Unwinding follows compiler-specific conventions. GCC and Clang on Linux and macOS use the Itanium C++ ABI, and MSVC uses its own scheme on Windows. Code written in another language, or built by a different toolchain, doesn't follow them. A **toolchain** is the compiler, linker and standard library used to build something.`,
      },
      {
        title: 'Why the public API returns error codes',
        body: `An **error code** is a value a function returns to say what went wrong, such as 0 for success and 2 for access denied. Many SDKs use exceptions inside, and return error codes at the public boundary. Why not just let the exceptions through? There are four reasons:

- **Callers may not be C++.** C has no \`catch\` at all. A C# program calling the DLL can't catch the exception as a C++ type either. On Windows it arrives, at best, as a generic \`SEHException\` ("External component has thrown an exception.") with neither the type nor the message. On other systems, Microsoft's .NET documentation warns of unpredictable behavior and crashes.
- **C++ callers may use another toolchain.** Throwing across a DLL boundary works reliably only when both sides share the compiler, the standard library and the exception settings. And some vendors turn exceptions off entirely, with \`-fno-exceptions\`.
- **Compilers may assume C functions don't throw.** MSVC's common \`/EHsc\` option includes a \`c\`, which tells the compiler that \`extern "C"\` functions never throw. So an exception escaping one gives undefined results.
- **Codes stay stable.** An **enum** is a set of named integer constants, and it looks the same to every language and compiler.

Here's what that looks like. First the public header, which compiles as both C and C++:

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

How does one header compile as both? Only a C++ compiler defines the macro \`__cplusplus\`. So a C++ compiler sees \`extern "C" {\` and \`}\` around the declarations, which gives all of them plain C names at once. A C compiler, which doesn't know \`extern "C"\`, skips those lines. The \`typedef\` lets C code write \`scanner_result\` instead of \`enum scanner_result\`.

Then the implementation inside the DLL:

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

\`SCANNER_API\` is the export macro from the libraries lesson.

Now look at the last \`catch\`. \`catch (...)\` catches every C++ exception, including types not derived from \`std::exception\`. \`std::exception\` is the standard library's base class for exceptions. Why does that matter? Because C++ can throw any type, even an \`int\`. So \`catch (const std::exception&)\` is not a catch-all, and \`catch (...)\` is.`,
      },
      {
        title: 'Error codes have their own traps',
        body: `Error codes aren't free of problems either. Here are four to watch for:

- **Ignored results.** A caller can drop a return value, and nobody notices. In C++ code, mark functions or types \`[[nodiscard]]\` (C++17), and the compiler warns when a result is ignored.
- **Renumbering.** The values are compiled into every vendor app. Give new codes new numbers. Never change or reuse an old one.
- **Lost detail.** A code says what kind of failure happened, but not the details. For those, add a separate function such as \`scanner_last_error_message()\`.
- **Half-written outputs.** Document what an output parameter holds after a failure, for example "unchanged", and test it.

Inside the SDK, C++ code is free to use exceptions. It can also use C++23's \`std::expected<T, E>\`, a return type that holds either a value or an error, like a \`Result\` type in other languages.`,
      },
    ],
    example: {
      title: 'A locked file at the boundary',
      steps: [
        `**Input.** A C caller scans a file that another process has locked. \`internal::ScanFile\` throws \`internal::AccessDenied\`.`,
        `**Without the wrapper.** The exception leaves the \`extern "C"\` function. C has no \`catch\`, so no handler is found. In practice, the vendor's process ends through \`std::terminate\` or an unhandled-exception crash.`,
        `**With the wrapper.** \`catch (const internal::AccessDenied&)\` turns the exception into \`SCANNER_E_ACCESS_DENIED\` (2). The vendor's code logs it, skips the file and carries on.`,
        `**Test.** A **test hook** is a place in the code where a test can swap in its own behavior. A GoogleTest case uses one to make the internal scanner throw. It then asserts \`EXPECT_EQ(scanner_scan_file("locked.bin", &count), SCANNER_E_ACCESS_DENIED)\`, and checks that \`count\` is unchanged.`,
      ],
      result: `The failure becomes a value the caller can handle, and the vendor's process keeps running.

What if the wrapper ended with \`catch (const std::exception&)\` instead of \`catch (...)\`? It would handle most cases. But a third-party library that throws its own type, not derived from \`std::exception\`, would still escape, and it would still end the process.`,
    },
    agentMistake: `Agents add boundary functions that call throwing APIs directly:

\`\`\`cpp
extern "C" scanner_result scanner_file_size(const char* path, uint64_t* out) {
    *out = std::filesystem::file_size(path);   // throws filesystem_error on failure
    return SCANNER_OK;
}
\`\`\`

\`std::filesystem::file_size(path)\` throws \`std::filesystem::filesystem_error\` when the file is missing or unreadable. It's far from the only one. Other common throwers are \`std::stoi\`, \`vector::at\`, growing a \`std::string\`, and \`new\`, which throws \`std::bad_alloc\`.

Either of two fixes works. Wrap the body the same way as \`scanner_scan_file\`. Or call \`file_size(path, ec)\`, which reports failure through a \`std::error_code\` instead of throwing.

In review, check that every function in the public C API file has its whole body wrapped.`,
    verify: `- **Negative tests at the boundary.** For each public function, force each failure: a null pointer, a missing file, a locked file, an injected \`bad_alloc\`. Assert the exact code each time. Wrap the call in \`EXPECT_NO_THROW(...)\`, so a leaked exception fails the test with a clear message.
- **Compile the header as C.** A \`consumer.c\` that includes \`scanner_api.h\` and calls one function proves the header has no C++-only syntax.
- **Static analysis.** Static analysis means checking code without running it, and clang-tidy is a static analysis tool for C++. Its \`bugprone-exception-escape\` check reports functions that must not throw, such as \`noexcept\` functions and destructors, when an exception can escape them. Its \`FunctionsThatShouldNotThrow\` option adds your public API names.
- **Code values.** One \`static_assert(SCANNER_E_ACCESS_DENIED == 2);\` per code catches renumbering.`,
    misconception: {
      claim: `SDKs avoid exceptions because exceptions are slow.`,
      correction: `With mainstream 64-bit compilers, code that doesn't throw pays very little for exception support. The cost comes mostly when an exception is actually thrown.

SDKs keep exceptions away from the public boundary for a different reason: callers in other languages or toolchains can't catch them. Inside the SDK, exceptions can be a good choice.`,
    },
    recap: [
      `An exception unwinds through frames using compiler-specific rules. Callers in C or other languages can't catch it as a C++ exception, and an exception leaving a \`noexcept\` function calls \`std::terminate\`.`,
      `A public C API catches everything, with \`catch (...)\` last, and returns stable error codes that are never renumbered.`,
      `Test every failure path at the boundary, and compile the public header as C.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `What happens when an exception leaves a function marked \`noexcept\`?`,
        answer: `\`std::terminate\` is called and the program ends, so no caller gets a chance to catch it. It's tempting to say "the caller's \`catch\` handles it", but that's true only for functions that are allowed to throw.`,
      },
      {
        kind: 'scenario',
        question: `An agent's diff renumbers the error enum so the values are sequential: \`SCANNER_E_INTERNAL\` changes from 99 to 4. All SDK tests pass. Do you approve it?`,
        answer: `No. Vendor apps compiled \`if (r == 99)\` into their binaries. After the update, an internal error no longer matches their check, and it may be treated as some other result. Error code values are part of the ABI: new values get new numbers, and old ones never change.

"All tests pass" is not a reason to approve. The SDK's tests are rebuilt with the new header, so they can't notice.`,
      },
      {
        kind: 'transfer',
        question: `A class inside the SDK closes a log file in its destructor, and the close call can throw. Nothing here crosses the public boundary. What can still go wrong?`,
        answer: `Destructors are \`noexcept\` by default. If the close throws and the exception leaves the destructor, \`std::terminate\` ends the process, even in pure C++ code. Catch and log inside the destructor, or close in a normal function that can report the error.

It's easy to believe that only the public C boundary needs care. But the \`noexcept\` rule applies everywhere.`,
      },
    ],
    sources: [
      { title: 'Microsoft Learn: Modern C++ best practices for exceptions and error handling', url: 'https://learn.microsoft.com/en-us/cpp/cpp/errors-and-exception-handling-modern-cpp' },
      { title: 'Microsoft Learn: /EH (Exception handling model)', url: 'https://learn.microsoft.com/en-us/cpp/build/reference/eh-exception-handling-model' },
      { title: 'cppreference: noexcept specifier', url: 'https://en.cppreference.com/w/cpp/language/noexcept_spec' },
    ],
  },

  'concurrency-mutex': {
    minutes: 38,
    problem: `The SDK scans files on four worker threads, and counts them with \`filesScanned++\`. A test scans 10,000 files and expects 10,000. It passes on your laptop. On CI, the servers that build and test every change, it occasionally reports a slightly lower number, and nobody can reproduce it.

What's going on? The counter has a data race. In C++ a data race is undefined behavior, so a wrong count is only the mildest thing that can happen. This lesson shows what a race is, why it's so dangerous, and how a mutex fixes it.`,
    sections: [
      {
        title: 'What a thread is',
        body: `Before we get to the bug, you need a clear picture of what a thread is. Most people skip this part, and that's why threads feel like magic later.

A running program is a **process**. The operating system gives each process its own memory, and other processes can't read or write it.

Inside a process, a **thread** is one sequence of instructions being carried out. Each thread has its own position in the code, and its own **stack**. The stack is the memory that holds the local variables of the functions the thread is running. Every process starts with one thread, the one that runs \`main\`, and the program can start more.

Do threads really run at the same time? Yes. A modern CPU has several **cores**. A core is a processing unit that can run a thread, so different threads really do run at the same moment on different cores.

What if there are more threads than cores? Then the operating system's **scheduler** takes over. The scheduler gives each thread a short turn and then pauses it, many times per second. It can pause a thread between any two machine instructions, the CPU's smallest steps, and you can't predict where. So the steps of two threads **interleave**: they mix together in an order that changes from run to run.

Here's the part that makes threads both useful and dangerous. All threads of a process share its memory. That includes:

- **Global variables.** These are declared outside any function.
- **Objects on the heap.** The **heap** is memory the program requests while it runs, for example with \`new\`.
- **Shared locals.** These are local variables that another thread has been given a pointer or reference to.

Sharing is what makes threads useful together, because nothing has to be copied between them. It's also the source of every bug in this module.

\`\`\`cpp
#include <iostream>
#include <thread>

void Work() { std::cout << "worker\\n"; }

int main() {
    std::thread t(Work);   // starts a second thread running Work()
    // main keeps running here at the same time
    t.join();              // join: wait until that thread has finished
}
\`\`\`

Until \`join()\` returns, nothing guarantees which thread's lines run first.

One rule will bite you if you forget it. A \`std::thread\` must be joined, or detached with \`t.detach()\`, before it is destroyed. Detaching lets the thread run on its own, with no way to wait for it. If you do neither, the program calls \`std::terminate\` and ends at once.`,
      },
      {
        title: 'Why ++ is really three steps',
        body: `So why does \`filesScanned++\` lose counts? Because \`counter++\` looks like one step, but the CPU does three:

1. **Load** the value into a **register**. A register is a tiny storage slot inside the CPU.
2. **Add** 1 to it.
3. **Store** it back to memory.

Now picture two threads doing this at the same moment:

| Thread 1 | Thread 2 | \`counter\` in memory |
|---|---|---|
| loads 0 | | 0 |
| | loads 0 | 0 |
| adds 1, stores 1 | | 1 |
| | adds 1, stores 1 | 1 |

Two increments ran, and the counter only went up by one. One increment is lost.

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

Two pieces of that code are new:

- \`[&counter] { ... }\` is a **lambda**. A lambda is a small unnamed function written right where it's used, like C#'s \`() => { ... }\`, and you passed one to \`sort\` in the containers lesson. Its square brackets list the outside variables it may use. \`&counter\` means it uses \`main\`'s \`counter\` by reference, so all four threads change the same variable. The lambdas lesson covers this in depth.
- \`threads.emplace_back(...)\` builds a new \`std::thread\` at the end of the vector, and that thread starts running the lambda at once.

What happens when you run it? With GCC 13 on Linux, two unoptimized runs printed 167097 and 199401, instead of 400000.

Built with \`-O2\`, it printed 400000. So did optimizing fix it? No. The **optimizer** is the part of the compiler that rewrites code to run faster, and \`-O2\` turns it on. Here it merged each thread's loop into one addition, which left far fewer chances to collide. That correct-looking result is luck. The program is still wrong.

And this isn't special to C++. The same program written in C# printed 211051, 160464 and 184513 in a .NET 9 Debug build.

Two threads touching the same variable, at least one of them writing, with nothing to put their steps in order, is called a **data race**.`,
      },
      {
        title: 'Why a data race is undefined behavior',
        body: `The definition hangs on one phrase: nothing putting the steps in order. So what does put them in order?

**Synchronization** is any tool that makes one thread's step wait for, or see, another thread's step. You'll meet three of them: a mutex (next section), an atomic operation (the atomics lesson) and \`join()\`. When synchronization puts one access after another, the standard says the first **happens before** the second.

A program with a data race has **undefined behavior**. That means the standard sets no rules at all for what it does.

Why would the standard be that harsh? Because the rule lets compilers optimize each thread as if no other thread touched its variables, and that keeps ordinary code fast. But it means the damage from a race goes far beyond lost updates:

- \`while (!done) {}\` on a plain \`bool done\` may be compiled to read \`done\` once, and then loop forever.
- On some platforms a 64-bit value can be **torn**. A torn read sees half of an old value and half of a new one.
- A thread reading a \`std::string\` or \`std::vector\` while another thread writes it can follow a pointer into freed memory, and crash.

So a crash, corrupted memory and a silent wrong answer are all possible outcomes of the same race.

What about \`volatile\`? This one trips up a lot of people. The C++ keyword \`volatile\` tells the compiler that every read and write of a variable must really happen. It exists mainly for memory that hardware devices change behind the program's back, not for threads. It does not make \`++\` one indivisible step, and it orders nothing between threads. So it doesn't fix a race.

One piece of good news: threads that only read shared data never race.`,
      },
      {
        title: 'A mutex lets one thread in at a time',
        body: `So how do you make the three steps of \`++\` safe? You make sure only one thread at a time can be doing them.

A **mutex**, short for mutual exclusion, is an object that only one thread can hold at a time. Taking hold of it is called **locking** it. A thread that tries to lock a mutex while another thread holds it waits until the holder unlocks it.

The code between lock and unlock is called the **critical section**. Only one thread at a time can be inside it, so its load, add and store can no longer interleave with another thread's.

\`\`\`cpp
#include <mutex>

int counter = 0;
std::mutex counterMutex;   // guards counter

void AddOne() {
    std::lock_guard<std::mutex> lock(counterMutex);   // locks here
    ++counter;
}   // lock's destructor unlocks, even if an exception is thrown
\`\`\`

There are two types here, and it's worth keeping them apart:

- \`std::mutex\` is the lock itself.
- \`std::lock_guard\` is a small helper object. Its constructor locks the mutex, and its destructor unlocks it. The \`<std::mutex>\` after it names the kind of mutex it handles.

Because the destructor unlocks, the lock is released when \`AddOne\` ends, even if an exception is thrown. That's RAII applied to locking: no code path can forget to unlock. If you've seen C#'s \`lock (gate) { ... }\` statement, which lets only one thread at a time run the block, \`lock_guard\` plays the part of its braces.

Unlocking does one more job. It publishes the writes made under the lock, so the next thread to lock the same mutex is guaranteed to see them.

Four rules keep a mutex honest:

- **Every access** to the guarded data, reads included, must hold the **same** mutex.
- **Keep critical sections short, and don't call unknown callbacks while holding a lock.** A **callback** is a function that other code handed you to call. It runs on your thread, so if it tries to take the same lock, your thread waits for itself, which the last rule covers. If it takes a different lock, your thread and another one can end up waiting for each other forever. That's a **deadlock**, and the deadlock lesson covers it.
- **For a single counter, \`std::atomic<int>\` is simpler.** It's an integer whose \`++\` happens as one indivisible step, so it needs no lock. The atomics lesson covers it. Use a mutex when several values must change together, so readers never see a half-updated state.
- **Never lock a \`std::mutex\` the same thread already holds.** That's undefined behavior, and in practice the thread usually waits for itself forever.`,
      },
    ],
    example: {
      title: 'Guarding scan progress',
      steps: [
        `**Input.** \`struct Progress { int files; std::int64_t bytes; std::string lastPath; };\` Four workers update it after each file. A UI thread reads it every 100 ms to draw a progress bar. The UI thread is the one that draws the user interface.`,
        `**Decide.** The three fields describe one moment, so one \`std::mutex\` guards the whole struct. Workers lock, update all three fields, and unlock. The UI locks, copies the struct, unlocks, and then draws from its copy.`,
        `**Observe before the fix.** First you need a **stress test**. That's a test that runs all four workers over many files, to make a race likely. Build it with **ThreadSanitizer**, TSan for short. TSan is a compiler mode that reports accesses that nothing orders, and "Verify it" below shows the setup. The run prints \`WARNING: ThreadSanitizer: data race\` with two stack traces: a write in one worker, and a previous write in another, both on the \`++files\` line.`,
        `**Observe after the fix.** TSan prints nothing. And the 10,000-file test returns 10,000 in each of 100 repeated runs.`,
      ],
      result: `Each update and each read now happens as one unit, and TSan sees every access ordered by the mutex.

Why not lock only in the workers, since "the UI only reads"? Because a read racing with a write is still a data race. TSan reports it. Worse, the UI can copy \`lastPath\` while a worker is reallocating its buffer, and that can crash.`,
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

Let's read the code first:

- \`items_.find(hash)\` returns an iterator to the matching entry, or \`items_.end()\` if there is none. An iterator is a position in the map.
- Each map entry is a pair, and \`it->second\` is its value.
- \`mutable\` lets \`const\` member functions such as \`Find\` lock \`mu_\` anyway, which the fixed version needs.

So where's the bug? \`Find\` can run while \`Insert\` is rehashing, and walk through freed bucket memory. Many readers at once are safe only while no thread is writing.

The C++ standard library has no thread-safe containers. So every standard container shared between threads needs your own lock.

In review, take every member touched by more than one thread and ask which mutex guards it. Then check that every access takes that mutex. A \`// guarded by mu_\` comment per member helps the next reviewer. Clang's Thread Safety Analysis can even enforce it at compile time, using \`-Wthread-safety\` with \`GUARDED_BY\` annotations on an annotated mutex type.`,
    verify: `Build with ThreadSanitizer (TSan). It's a compiler mode that records memory accesses and locks while the program runs, and reports accesses that are not ordered:

\`\`\`
clang++ -std=c++20 -g -O1 -fsanitize=thread race.cpp -o race && ./race
\`\`\`

\`g++\` accepts the same flag. TSan works with GCC and Clang on Linux and macOS. On Windows, use WSL, as the setup lesson's table says. MSVC has no TSan, and MinGW GCC supports neither AddressSanitizer (ASan) nor TSan.

The report for the counter program starts like this (abridged):

\`\`\`
WARNING: ThreadSanitizer: data race (pid=763747)
  Read of size 4 at 0x7ffedc74b7e4 by thread T2:
    #0 operator() race.cpp:10
  Previous write of size 4 at 0x7ffedc74b7e4 by thread T1:
    #0 operator() race.cpp:10
\`\`\`

What's \`operator()\`? It's the lambda's body. The compiler turns each lambda into a small object with a call function of that name.

TSan reports a race whenever the unordered accesses happen during the run, even if the output was correct. That's its big strength. It has limits, though:

- It only sees code that actually ran.
- It slows the program roughly 5 to 15 times.
- It can't share a build with ASan.

When it reports anything, the process exits with code 66, so CTest, CMake's test runner, marks the test failed.`,
    misconception: {
      claim: `On x86 an \`int\` write is atomic in hardware, done in one indivisible step, so a race on an \`int\` is harmless.`,
      correction: `The C++ standard defines what your program means, and it makes a data race undefined behavior, whatever the CPU does. \`++\` is still a separate load and store. And the compiler may keep the value in a register, or merge loops. The counter example lost more than half of its increments on x86.`,
    },
    recap: [
      `A thread is one sequence of instructions inside a process. All threads share the process's memory, and the scheduler interleaves their steps differently on every run.`,
      `A data race is two unordered accesses to the same location from different threads, at least one of them a write. It's undefined behavior, which is worse than a wrong number.`,
      `A mutex orders accesses. Every read and write of the guarded data must hold the same mutex, and \`lock_guard\` makes the unlock automatic.`,
      `ThreadSanitizer finds races that happened in a run, even when the output looked right. Run it with GCC or Clang on Linux, macOS or WSL.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `In one sentence, what makes two memory accesses a data race?`,
        answer: `Two threads access the same memory location, at least one access is a write, and no synchronization orders them. "Two threads use the same variable" isn't enough: reads alone are never a race.`,
      },
      {
        kind: 'scenario',
        question: `Workers \`push_back\` findings into \`std::vector<Finding> findings_\` while holding \`mu_\`. An agent adds \`size_t Count() const { return findings_.size(); }\` with no lock, because "it only reads". Approve it, or change it?`,
        answer: `Change it. \`size()\` reads the vector's internal pointers while a worker's \`push_back\` may be writing them, and that's a data race. Lock \`mu_\` in \`Count()\`, or keep a separate \`std::atomic<size_t>\` that workers increment.

Marking the vector \`volatile\` won't fix it. \`volatile\` orders nothing between threads.`,
      },
      {
        kind: 'transfer',
        question: `Four threads hash files. Design A: every thread calls \`results.push_back(h)\` on one shared vector. Design B: \`results\` is created with one slot per file before the threads start, each thread writes only \`results[i]\` for its own range of \`i\`, and the main thread reads \`results\` after joining all four. Which design needs a mutex, and why does the other not?`,
        answer: `Design A needs a mutex. \`push_back\` changes the vector's size and may move its whole buffer, so two threads calling it at once is a data race.

Design B needs none. No memory location is written by two threads, and \`join()\` orders every write before the main thread's reads.

You might think B needs a lock because the threads share one vector. But a data race needs the same location, not merely the same container.`,
      },
    ],
    sources: [
      { title: 'cppreference: Memory model (threads and data races)', url: 'https://en.cppreference.com/w/cpp/language/memory_model' },
      { title: 'cppreference: std::mutex', url: 'https://en.cppreference.com/w/cpp/thread/mutex' },
      { title: 'Clang: ThreadSanitizer', url: 'https://clang.llvm.org/docs/ThreadSanitizer.html' },
    ],
  },

  'concurrency-deadlock': {
    minutes: 32,
    problem: `The SDK has a \`PolicyStore\` guarded by \`policyMu\`, and a \`ResultCache\` guarded by \`cacheMu\`. Under load, a vendor's endpoint agent freezes. CPU use drops to zero, no error is logged, and the UI stops updating.

Someone takes a **process dump**. A process dump is a snapshot of every thread's state at one moment. It shows two threads, each waiting inside \`std::mutex::lock\`, and each holding the lock the other one wants. Neither will ever move again.`,
    sections: [
      {
        title: 'How two locks deadlock',
        body: `A **deadlock** is a state where each thread in a group waits for a lock held by another thread in the group, so none of them can continue. The smallest case is two mutexes taken in opposite orders:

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

Let's walk through the bad timing:

1. T1 locks \`a\`.
2. T2 locks \`b\`.
3. T1 tries to lock \`b\`. T2 holds it, so T1 waits.
4. T2 tries to lock \`a\`. T1 holds it, so T2 waits.

Now each waits for the other, forever. But if the timing doesn't line up that way, both finish. That's why deadlocking code can pass thousands of test runs.

Picture two cars meeting on a one-lane bridge from opposite ends. Each needs the other to back up first, and neither will. The picture stops working in one place: real drivers eventually give up and reverse. Threads waiting in \`lock()\` never do.

So what has to be true for a deadlock? Four conditions, all at once:

1. Each lock has only one owner at a time.
2. A thread holds one lock while it waits for another.
3. Nobody can take a lock away from the thread holding it.
4. The waits form a **cycle**: each thread waits for the next, and the last waits for the first.

Break any one of them, and deadlock is impossible. In practice, you break the cycle.

Here's what makes it hard in real code. The second lock is rarely in the same function as the first. It usually sits in a function called while the first lock is held, or in a callback.`,
      },
      {
        title: 'Fix 1: one global lock order',
        body: `The most reliable fix is to choose an order and make every thread follow it, for example "\`policyMu\` before \`cacheMu\`". Why does that work? A cycle needs one thread holding \`policyMu\` while it waits for \`cacheMu\`, and another holding \`cacheMu\` while it waits for \`policyMu\`. The order forbids the second: nobody may ask for \`policyMu\` while holding \`cacheMu\`. So the waits can only point one way, and they can never loop back.

The catch is that the order applies across function calls. Code holding \`cacheMu\` must never call anything that takes \`policyMu\`. No single function shows you the order, so write it down next to the mutex declarations.

Holding one lock while taking another is called **nesting** locks. Two habits keep nested locks rare:

- Copy what you need, release the lock, and only then call other components.
- Never call unknown code while holding a lock. That includes callbacks, virtual functions a vendor implements, and logging that may lock internally.

What if one thread locks the same mutex twice? Locking a \`std::mutex\` that the same thread already holds is undefined behavior, and it usually hangs, because the thread waits for itself.

\`std::recursive_mutex\` allows it. It's **reentrant**, which means the thread that holds it can lock it again. But needing one is often a warning sign: a function is calling back into its own component halfway through an update.

C# may have hidden this from you. C#'s \`lock\` statement, which lets only one thread at a time run a block, is reentrant too, so a C# version of such code would not hang. A \`std::mutex\` would.`,
      },
      {
        title: 'Fix 2: std::scoped_lock for locks taken together',
        body: `Sometimes one function genuinely needs several mutexes at the same moment. For that, C++17 has \`std::scoped_lock\`. It locks all of them using a deadlock-avoidance algorithm, the same one \`std::lock\` uses, and unlocks them all at the end of the scope:

\`\`\`cpp
#include <mutex>

std::mutex quarantineMu, restoredMu;

void Restore() {
    std::scoped_lock lock(quarantineMu, restoredMu);   // both, or wait for both
    // move the record from the quarantine map to the restored map
}
\`\`\`

Another function may write \`std::scoped_lock lock(restoredMu, quarantineMu);\`, in the other order, and the two still can't deadlock.

There's a limit, though. \`scoped_lock\` only knows about the mutexes passed to it in that one call. A lock taken later, inside a called function, is outside its protection. So nested locks across functions still need the global order.`,
      },
    ],
    example: {
      title: 'Finding the cycle in PolicyStore and ResultCache',
      steps: [
        `**Input.** \`ApplyPolicy()\` locks \`policyMu\`, then calls \`cache.InvalidateAll()\`, which locks \`cacheMu\`. \`StoreResult()\` locks \`cacheMu\`, then calls \`policy.CurrentVersion()\`, which locks \`policyMu\`.`,
        `**Draw the lock graph.** A lock graph has one arrow for each "held this lock while taking that one". The first path gives policy → cache. The second gives cache → policy. Together they form a cycle.`,
        `**Decide.** Keep "policy before cache", and remove the cache → policy arrow. \`StoreResult()\` reads \`policy.CurrentVersion()\` first, with no lock held. Then it locks \`cacheMu\` and stores the result, tagged with that version. Lookups ignore results tagged with an older version, so a policy change between the two steps can't leave a stale result in use.`,
        `**Observe.** Before the fix, a two-thread stress test with 100,000 iterations per thread hangs on some runs, and its CTest timeout turns the hang into a failure. ThreadSanitizer reports \`lock-order-inversion (potential deadlock)\` even on the runs that finished. After the fix, both are clean.`,
      ],
      result: `The lock graph has no cycle, so no timing can deadlock it.

What about replacing \`lock()\` with \`try_lock()\` in a retry loop? \`try_lock()\` gives up at once instead of waiting. That avoids a permanent hang, but threads can keep failing and retrying together, over and over. That's called a **livelock**. And the cycle stays in the design, for the next change to trip over.`,
    },
    agentMistake: `Agents often fix one race by adding a lock, without checking which locks callers already hold, or which locks the called functions take:

\`\`\`cpp
void ResultCache::Store(const Result& r) {
    std::lock_guard<std::mutex> lock(cacheMu_);
    if (r.policyVersion != policy_.CurrentVersion())   // CurrentVersion() locks policyMu
        return;
    items_[r.path] = r;
}
\`\`\`

Each function looks correct on its own. The deadlock exists only between this function and \`ApplyPolicy()\`, in another file.

In review, make two lists for every lock a diff adds. First, which locks may a caller already hold? Second, which functions run while this lock is held? If either list reaches another component's lock, check it against the documented order.`,
    verify: `- **ThreadSanitizer** detects an inconsistent lock order even when the run didn't hang. Take the \`T1\`/\`T2\` program above and run the two threads one after the other, so no hang can happen. GCC 13's TSan still printed (abridged):

\`\`\`
WARNING: ThreadSanitizer: lock-order-inversion (potential deadlock) (pid=763804)
  Cycle in lock order graph: M0 (0x55f552a9c080) => M1 (0x55f552a9c040) => M0
  Mutex M1 acquired here while holding mutex M0 in thread T1:
    #4 T1() lockorder.cpp:7
  Mutex M0 acquired here while holding mutex M1 in thread T2:
    #4 T2() lockorder.cpp:12
\`\`\`

- **A stress test with a timeout.** Run both code paths from several threads in a loop. Give it a CTest timeout, so a hang fails CI instead of blocking it: \`set_tests_properties(cache_stress PROPERTIES TIMEOUT 60)\`.
- **When something hangs**, attach a debugger and read every thread's stack. On Linux that's \`gdb -p <pid>\` and then \`thread apply all bt\`. In Visual Studio, use the Parallel Stacks window. The signature is two threads waiting in \`lock\`, each holding what the other wants.`,
    misconception: {
      claim: `\`std::scoped_lock\` prevents all deadlocks.`,
      correction: `It prevents deadlock among the mutexes passed to it in one call. But suppose code holding a \`scoped_lock\` later takes a different mutex, inside a called function. That lock is outside its protection, and a cycle is possible again. Nested locks still need one documented order.`,
    },
    recap: [
      `A deadlock is a cycle of threads, each holding a lock the next one wants. The usual cause is two code paths taking the same locks in opposite orders.`,
      `Break the cycle with one global lock order, and by not calling other components or callbacks while holding a lock. Use \`std::scoped_lock\` when one place needs several mutexes at once.`,
      `ThreadSanitizer reports lock-order inversions without needing the hang. Stress tests need a timeout, so a hang fails instead of blocking CI.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Thread 1 holds A and waits for B. Thread 2 holds B and waits for C. Thread 3 holds C and waits for A. Is this a deadlock?`,
        answer: `Yes. The waits form a cycle: 1 waits on 2, 2 on 3, and 3 on 1, so no thread can proceed. You might think only two threads can deadlock, but a cycle of any length is enough.`,
      },
      {
        kind: 'scenario',
        question: `One function must move a record from \`quarantine_\` (guarded by \`qMu\`) to \`restored_\` (guarded by \`rMu\`), and no other thread may ever see the record in neither map. What do you write?`,
        answer: `Write \`std::scoped_lock lock(qMu, rMu);\`, then erase from one map and insert into the other inside that scope. Both locks are held for the whole move. And \`scoped_lock\` can't deadlock with another function that names the same mutexes in the other order.

The tempting wrong design locks \`qMu\`, removes the record, unlocks, then locks \`rMu\` and inserts. It can't deadlock, but between the two steps the record is in neither map.`,
      },
      {
        kind: 'transfer',
        question: `The SDK calls a vendor's \`onThreatFound\` callback while holding its internal \`resultsMu\`. The vendor's callback calls \`scanner_get_results()\`, which locks \`resultsMu\`. What happens, and what is the fix?`,
        answer: `The same thread tries to lock a \`std::mutex\` it already holds. That's undefined behavior, and in practice the thread usually hangs forever. The fix: collect what the callback needs, release \`resultsMu\`, and only then call the callback.

\`std::recursive_mutex\` looks like a fix, but it isn't a good one. The hang stops, but the vendor's code then runs while the SDK's data may be half-updated.`,
      },
    ],
    sources: [
      { title: 'cppreference: std::scoped_lock', url: 'https://en.cppreference.com/w/cpp/thread/scoped_lock' },
      { title: 'C++ Core Guidelines CP.22: never call unknown code while holding a lock', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rconc-unknown' },
      { title: 'CMake: TIMEOUT test property', url: 'https://cmake.org/cmake/help/latest/prop_test/TIMEOUT.html' },
    ],
  },

  'concurrency-atomic': {
    minutes: 33,
    problem: `An agent adds scan cancellation. The UI sets a plain \`bool cancelRequested = true;\`, and the worker checks it between files. In the release build, the scan sometimes never stops.

The same diff makes \`CancelScan()\` wait for the worker with \`cv.wait(lock)\`. That call hangs whenever the worker finished before the wait started.

Two bugs, one cause: sharing state between threads without the right tool. This lesson gives you the two tools these bugs need, and shows when each one is enough.`,
    sections: [
      {
        title: 'When an atomic is enough',
        body: `An **atomic** operation is indivisible. Other threads see it either not started or complete, never half done.

\`std::atomic<T>\` makes operations on one variable atomic and ordered. So concurrent access to that variable is not a data race.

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

Three operations matter here:

- \`load()\` reads the value.
- \`store()\` writes it.
- \`fetch_add(1)\` is a **read-modify-write**. It reads the value, adds 1 and writes it back, all as one indivisible step. So the lost update from the mutex lesson can't happen.

So when is an atomic enough? When you have **one independent value**: a counter, a flag, a statistic. It is not enough in two cases:

- **Several values must change together.** A reader can see one atomic updated and the other not yet. Use a mutex.
- **You check a value, then act on it.** \`if (active.load() < kMaxActive) ++active;\` is two operations, and another thread can act between them. Use a mutex, or \`compare_exchange\`, which writes only if the value is still the one you read:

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

Let's walk through one pass. \`cur\` holds what you last read, say 2. \`compare_exchange_weak(cur, cur + 1)\` checks whether \`active\` still holds 2. If it does, it writes 3 and returns true, so the loop ends. If another thread changed it to 4, it writes nothing, puts 4 into \`cur\`, which it takes by reference, and returns false. The loop then re-checks \`cur < kMaxActive\`, and with 4 it stops. So after the loop, \`cur < kMaxActive\` is true only when your write went through.

There's one more setting you'll see in agent code. Atomic operations take an optional **memory order**. The memory order decides what other threads are guaranteed to see. With the default, a thread that sees your atomic write also sees every ordinary write you made before it. Weaker orders drop parts of that guarantee. The default, \`std::memory_order_seq_cst\`, is the strictest and the easiest to reason about. \`memory_order_relaxed\` suits a statistics counter that nothing else depends on.

Stick with the default unless you can explain why not. When an agent writes \`relaxed\` on a flag that announces other data is ready, ask for the justification.`,
      },
      {
        title: 'Waiting for a condition',
        body: `Now the second bug. A thread that must wait for something, such as "the queue has a job", should sleep. It shouldn't spin. **Spinning** means re-checking in a tight loop, which keeps a CPU core busy the whole time.

Words you'll need:

- A **queue** is a container that hands out items in the order they were added.
- A **condition variable** lets a thread sleep until another thread notifies it.
- To **notify** a waiting thread is to tell it to wake up and check again.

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

First, notice the extra braces in \`Producer\`. They end the \`lock_guard\`'s scope early, so the mutex is already unlocked when \`notify_one()\` wakes the consumer. Otherwise the consumer would wake up only to wait for the lock.

Now the consumer. \`cv.wait(lock, pred)\` behaves like \`while (!pred()) cv.wait(lock);\`. Let's unpack that.

Each plain \`wait\` unlocks the mutex and goes to sleep, as one indivisible step. When it wakes, it locks the mutex again. That's why it needs a \`std::unique_lock\`, which can unlock and relock. A \`lock_guard\` can't.

The **predicate** is the condition, written as a lambda. Its capture list is empty, yet it reads \`jobs\` and \`shuttingDown\`. That's allowed because they're global variables. A capture list is only needed for local variables, and globals are visible to every function, lambdas included.

Why re-check the predicate in a loop? Because it protects against two real events:

- A **spurious wakeup**. \`wait\` may return with no notify at all. The loop re-checks the predicate and sleeps again.
- A **lost wakeup**. The notify happened before the thread started waiting. The predicate is already true, so the thread never goes to sleep in the first place.`,
      },
      {
        title: 'Why the flag must change under the mutex',
        body: `Here's a rule that surprises almost everyone. Write the variables a predicate reads while holding the same mutex, **even if they are atomic**. Why? Walk through what can happen otherwise:

1. The waiter checks the predicate and gets false.
2. The other thread sets the flag and calls \`notify_one()\`.
3. The waiter goes to sleep.

The notify found nobody waiting, so the waiter sleeps forever.

Setting the flag under the mutex closes that gap. The waiter holds the mutex from its check until it is asleep. So the change lands either before the waiter's check or after it is asleep, never in between.

If you own the thread, \`join()\` is the simplest way to wait for it to finish. C++20 also adds ready-made tools for common waits, such as \`std::latch\`, which waits until a set number of tasks have finished. You can look them up when you need them.`,
      },
    ],
    example: {
      title: 'Cancel, then wait until the worker has really stopped',
      steps: [
        `**Input.** \`CancelScan()\` must stop a worker that runs as a thread-pool task. It must not return until the worker has stopped using the scan buffers, because the caller frees them next. The pool owns the thread, so there's nothing to \`join()\`.`,
        `**Decide the flag.** "Please stop" is one independent value that the worker checks between files. So it's \`std::atomic<bool> cancelRequested\`.`,
        `**Decide the wait.** "Worker finished" is a condition to sleep on. So it's \`bool finished\`, guarded by \`mu\`. The worker sets it under the lock and calls \`cv.notify_all()\`. \`CancelScan()\` calls \`cv.wait(lock, [&] { return finished; });\`.`,
        `**Observe.** A stress test runs 10,000 start-then-cancel cycles. It waits with \`wait_for\` and a 5-second timeout, so a hang fails the test. The original version hangs on cycles where the worker finished first, and TSan reports a data race on the plain \`bool\`. The fixed version completes, and TSan is clean.`,
      ],
      result: `The flag is atomic because it is a single value. The wait has a predicate because it waits for a condition.

Why not just spin on an atomic, with \`while (!finished.load()) {}\`? It's correct, but it keeps a CPU core busy for the whole wait. An endpoint agent on a user's laptop shouldn't do that.`,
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

It has three bugs:

1. A data race on \`ready\`, which is shared but neither atomic nor guarded.
2. A lost wakeup, when \`Signal()\` runs before \`Wait()\`.
3. An early return on a spurious wakeup, because there's no predicate.

In review, check three things. Every \`wait\` has a predicate. Every variable the predicate reads is written under the same mutex. And every flag shared between threads is atomic or guarded.`,
    verify: `- **ThreadSanitizer** reports the non-atomic flag as a data race. The setup is in the mutex lesson; use GCC or Clang on Linux, macOS or WSL.
- **Turn hangs into failures.** In tests, wait with \`cv.wait_for(lock, std::chrono::seconds(5), pred)\`. It returns \`false\` on timeout, so \`ASSERT_TRUE(...)\` fails cleanly instead of hanging CI.
- **Force the bad order.** Write one test that signals before the wait starts. Without a predicate it hangs every time. That makes the lost-wakeup bug deterministic: it happens on every run, not by chance.
- **Repeat** the start-and-cancel cycle thousands of times. The repeat-and-stress lesson shows how.`,
    misconception: {
      claim: `A \`volatile bool\` is the right way to share a stop flag between threads.`,
      correction: `The habit comes from C#. There, a field marked \`volatile\` and shared between threads gets ordering guarantees from the language specification, and Microsoft's own \`volatile\` example uses a stop flag just like this.

C++ \`volatile\` is different. It makes nothing atomic and orders nothing between threads, so a \`volatile bool\` shared by two threads is still a data race. Use \`std::atomic<bool>\`.`,
    },
    recap: [
      `Use \`std::atomic\` for one independent value. Use a mutex when several values change together, or when you check a value and then act on it.`,
      `Wait with \`cv.wait(lock, predicate)\`. The predicate handles both spurious and lost wakeups.`,
      `Write the variables a predicate reads while holding the waiter's mutex, even if they are atomic.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `\`std::atomic<int> n{0};\` Two threads each run \`n = n + 1;\` once. Is the final value always 2?`,
        answer: `No. \`n = n + 1\` is an atomic load followed by a separate atomic store, and the other thread can load in between, so one increment can be lost. \`++n\` or \`n.fetch_add(1)\` is a single read-modify-write, and always gives 2. It's tempting to say "yes, because \`n\` is atomic". Each operation is atomic, but the pair is not.`,
      },
      {
        kind: 'scenario',
        question: `A worker reports \`threatsFound\` and \`lastThreatPath\` to the UI after each detection. Do you use two atomics or one mutex?`,
        answer: `One mutex guarding both, because the UI must never see a count that doesn't match the path.

\`std::string\` can't go in \`std::atomic\` anyway. It isn't **trivially copyable**, which means you can't copy it correctly by copying its raw bytes. A string owns a heap buffer, so a byte copy would not copy the string correctly.

Two atomics is the tempting wrong choice. Each field is safe alone, but the UI can read the pair half-updated.`,
      },
      {
        kind: 'transfer',
        question: `\`finished\` is already a \`std::atomic<bool>\`. Why must the worker still set it while holding the mutex the waiter passes to \`cv.wait(lock, [&] { return finished.load(); })\`?`,
        answer: `Without the mutex, the worker can set \`finished\` and notify after the waiter checked the predicate, but before it went to sleep. The notify is lost, and the waiter sleeps forever. Holding the mutex while setting the flag puts the change either before the check or after the sleep.

It's easy to believe that atomicity is enough. It prevents a data race, but not this lost wakeup.`,
      },
    ],
    sources: [
      { title: 'cppreference: std::atomic', url: 'https://en.cppreference.com/w/cpp/atomic/atomic' },
      { title: 'cppreference: std::condition_variable', url: 'https://en.cppreference.com/w/cpp/thread/condition_variable' },
      { title: 'cppreference: condition_variable::wait', url: 'https://en.cppreference.com/w/cpp/thread/condition_variable/wait' },
    ],
  },

  'concurrency-10655': {
    minutes: 39,
    problem: `This lesson is about your own pull request, so an interviewer can dig as deep as they like. Here's the starting point. In METAL GEAR SOLID Master Collection running on AnyPS5, the slowest frame of the first page turn took between 73.7 and 113.0 ms. Part of that time was \`GuestMemory::ImportWatched\` hashing memory pages on the draw path, the code that must finish before a frame can be drawn. Your merged PR #10655 spread that hashing over several threads.

An interviewer will ask why it was safe without locks, why small imports stay on one thread, and what the measurements showed. You should also say plainly how the work was done with your agent harness.`,
    sections: [
      {
        title: 'What the code does and where the time went',
        body: `Let's start with the words this story needs. You met guest and host memory in the #11152 lesson. Here are three more:

- AnyPS5 is an **emulator**. An emulator is a PC program that runs PS5 games by imitating the console.
- A **frame** is one image the game draws. At 60 frames per second, each frame has about 16.7 ms, so a 100 ms frame is a visible stall.
- An **import** is the step where the emulator hands a range of guest memory to the host graphics side for a draw. The PR calls that range the **import window**.

So what gets hashed? Pages, but careful with that word. In #11152 a page was AnyPS5's 16 KiB unit. In this lesson a **page** is the 4 KiB unit that Windows tracks when it watches memory for writes. Windows can **write-watch** memory that was allocated with the \`MEM_WRITE_WATCH\` flag. That means the OS records which pages were written since the watch was last reset.

\`GuestMemory::ImportWatched\` makes two passes around an import:

1. **Before:** hash every watched page in the import's range. Hashing computes a short fingerprint of the page's contents, as in the STL lesson.
2. **After:** for every page the import reports as written, hash it again and compare. An unchanged hash means the report came from the import itself. A changed hash means a CPU store happened during the import. A **CPU store** here is a write to guest memory made by code running on the CPU, such as the game's own code, rather than by the import.

Both passes ran on the calling thread. That's the draw path whenever a draw needs a new host import, so their time went straight into the frame.

So was hashing the slow part? Only partly. Hashing was the smaller part of the cost. On Windows, the first touch of write-watched memory that was never touched before must **fault in** each page. Here's what that means:

1. The read reaches a page that has no physical memory behind it yet.
2. The CPU raises a page fault, an event that stops the read and hands control to the OS.
3. The OS maps a physical page, and only then can the read finish.

A standalone loop over 64 MiB measured:

| Memory state | 1 thread | 4 threads |
|---|---|---|
| Fresh \`MEM_WRITE_WATCH\` memory | 33–67 ms | 12–20 ms |
| Pages already resident (backed by physical memory) | 7–13 ms | about 3.3 ms |

What about forcing the pages resident first, with \`VirtualLock\`? That cost 47–57 ms, more than the problem it would remove.`,
      },
      {
        title: 'Splitting the work with no shared writes',
        body: `How do you make that faster without adding locks? Give each thread its own part of the work, and its own place to put results.

Both passes now split their pages into contiguous chunks, one per thread. Each thread writes only its own slots of a result array, and that array is sized before the threads start. No memory location is written by two threads, so there's no data race, and no lock is needed.

But how does the calling thread know the results are ready? It reads them only after every worker has been **joined**, which means waited for until it finished. \`join()\` is a synchronization point: everything a thread wrote happens before \`join()\` returns.

The PR uses \`std::jthread\`, from C++20. A **\`std::jthread\`** is a \`std::thread\` that joins automatically in its destructor. Why does that matter? Destroying a plain \`std::thread\` that was never joined or detached calls \`std::terminate\`, even if the thread has already finished. That's the rule from the mutex lesson. So \`jthread\` removes that risk on every early return.

Here's a simplified sketch of the pattern. It's not the PR's code (C++20):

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

A \`std::span\` is a view of an array that doesn't own it: just a pointer plus a length. Here's how to read the rest of the sketch:

- \`threads\` is the smallest of three numbers: the cap of 4, half the hardware threads, and the number of whole 1024-page chunks. Each \`std::max<std::size_t>(1, ...)\` stops a number from dropping to 0. The \`<std::size_t>\` tells \`max\` which type to compare in. \`max\` needs both values to have one type, and a plain \`1\` is an \`int\`. The braces in \`std::min({...})\` let \`min\` compare more than two values at once.
- \`hardware_concurrency()\` returns 0 when it can't tell, so \`std::max(1u, ...)\` turns that into 1. The \`u\` makes the 1 unsigned, the same type the function returns.
- \`chunk\` is the page count divided by \`threads\`, rounded up. Adding \`threads - 1\` before an integer division is the usual way to round up. With small numbers, 10 pages on 3 threads give (10 + 2) / 3 = 4, so the chunks are 4, 4 and 2.
- The calling thread hashes chunk 0 itself. That's why the loop that starts workers begins at \`t = 1\`.
- \`[=]\` copies \`begin\`, \`end\` and the two spans into each lambda, so no worker reads a loop variable that keeps changing.

This sketch was checked against a single-threaded loop. It gave identical hashes for 0, 1, 1023, 1024, 2048, 4097 and 10,000 pages, and ThreadSanitizer reported nothing.

Two details about the slots are worth knowing:

- **Never use \`std::vector<bool>\` for per-thread results.** It packs 8 values into each byte. So threads writing neighboring indices write the same byte, and TSan reports that as a race.
- **Watch the chunk edges.** Neighboring slots at the edge of two chunks can share a **cache line**. A cache line is the 64-byte block that CPU caches move as one unit. When two cores keep writing different slots that happen to sit on the same line, they pass the line back and forth, even though neither touches the other's data. That's called **false sharing**. It costs only speed, not correctness, and with contiguous chunks it happens only at the few edges.`,
      },
      {
        title: 'How many threads, and when not to bother',
        body: `The PR's rule has three parts: up to 4 threads, at most half the hardware threads, and at least 1024 pages (4 MiB) per thread. Small imports stay on the calling thread.

A **hardware thread** is a thread the CPU can truly run at the same instant. Each core gives one, or two on CPUs that run two threads per core. \`std::thread::hardware_concurrency()\` reports how many the machine has.

Why each limit?

- **Minimum chunk.** Starting and joining an OS thread has a fixed cost, often tens of microseconds. From the resident-page numbers, hashing costs roughly 0.4 to 0.8 µs per page. So 1024 pages are about 0.4 to 0.8 ms of work, which is large next to a thread start. A 16-page import is about 10 µs of work, less than a thread would cost.
- **Half the hardware threads, and at most 4.** The emulator's own threads, the game's threads and the GPU driver all need cores at the same time. With more runnable threads than free cores, the OS keeps switching between them, and each switch costs time without adding any work.

Then there's the ceiling on any speedup. **Amdahl's law** says that if a fraction *p* of a task can run in parallel on *n* threads, the best speedup is \`1 / ((1 - p) + p / n)\`.

Let's apply it. Suppose, just for illustration, that 40% of a frame ran in parallel. Then 4 threads would give at most \`1 / (0.6 + 0.1)\`, which is about 1.4 times. Even perfect threading can't beat that.

Now the real numbers. The hashing loop got about 2 to 4 times faster on 4 threads. Less than 4 is expected, because threads take time to start, and some work doesn't split perfectly, possibly including parts of the OS's page-fault handling. The frame improved less again, because hashing is only part of a frame.`,
      },
      {
        title: 'Keeping the check correct, and telling the story',
        body: `Splitting the work changed one more thing, and an interviewer may well probe it: did the check stay correct?

The **walk** is the step that goes through the pages the import reports as written, and resets their write watch. Before the change, the after-import checks ran inside the walk's callback, page by page. Now the walk returns first, and the parallel checks run afterwards.

So does the new order still catch a CPU store the way the old one did? Yes. The order that made the check correct is kept. Each page is still hashed after the walk has reset its write watch, so a CPU store in the import window is caught, just as before.

Here are the numbers from the game:

| First page turn, METAL GEAR SOLID Master Collection | main | with #10655 |
|---|---|---|
| Slowest frame | 73.7–113.0 ms | 63.5–79.6 ms |
| Earlier batch, longest frame | 82.1–228.1 ms | 61.0–63.7 ms |

The ranges come from repeated runs. That's the honest way to report frame times, because they are noisy.

A short answer you can adapt:

> "In AnyPS5 I contribute through an AI coding-agent harness I built, with test-first verification. In #10655, part of a slow page-turn frame was hashing write-watched pages on the draw path, mostly Windows faulting in fresh pages. With the agent, I split both hashing passes across up to four \`std::jthread\`s, each writing only its own result slots so no locks are needed, and kept small imports on the calling thread. My part was defining the problem, checking the design for races and ordering, and checking the measurements. The standalone loop went from 33–67 ms to 12–20 ms, and the slowest frame from up to 113 ms to under 80 ms."

Adjust the wording to match exactly what you did, and what the agent did.`,
      },
    ],
    example: {
      title: 'From slow frame to merged change',
      steps: [
        `**Input.** The first page turn has a slow frame. \`ImportWatched\` hashes every watched page before and after a host import, on the draw path. A standalone loop over 64 MiB of fresh \`MEM_WRITE_WATCH\` memory takes 33–67 ms on one thread.`,
        `**Options.** Skipping the hashes is unsafe, because CPU stores during the import would go unnoticed. Pre-faulting means forcing every page resident up front, and doing it with \`VirtualLock\` measured 47–57 ms, which is worse. Splitting the pages over threads that each write their own slots needs no locks.`,
        `**Decide the limits.** At most 4 threads, and at most half the hardware threads. At least 1024 pages per thread. Run the after-import checks once the walk has returned, still hashing each page after its write watch was reset.`,
        `**Observe.** The standalone loop takes 12–20 ms on four threads. In the game, the slowest frame of the first page turn drops from 73.7–113.0 ms on main, the project's main branch, to 63.5–79.6 ms.`,
      ],
      result: `The stall shrank because page faults and hashing now run on several cores at once. And no locks are needed, because each thread owns its slots and the caller reads them only after the join.

What about a shared \`std::vector\` filled with \`push_back\` under a mutex? It's correct, but the threads queue up on the lock. And the results arrive in random order, so each entry would also need its page number.`,
    },
    agentMistake: `An agent's version of this change could look reasonable and still contain two bugs:

\`\`\`cpp
std::vector<bool> changed(pages.size());            // bits share bytes across threads
for (std::size_t t = 0; t < threads; ++t) {
    workers.emplace_back([&] {                       // t captured by reference
        for (std::size_t i = t * chunk; i < std::min(n, (t + 1) * chunk); ++i)
            changed[i] = HashPage(pages[i]) != before[i];
    });
}
\`\`\`

Here they are:

1. **\`std::vector<bool>\`** makes neighboring results share a byte, so threads at the chunk edges race.
2. **\`[&]\` captures the loop variable \`t\` by reference.** The loop keeps changing \`t\`, and \`t\` no longer exists after the loop ends, while threads may still read it. So threads hash the wrong ranges, and the reads of \`t\` are themselves a data race.

GCC 13's TSan reported both patterns in small test programs.

In review, check three things: the slot type, that per-thread indices are captured by value, and that results are read only after every thread has joined.`,
    verify: `- **Equivalence test.** Compare the multi-threaded result with the single-threaded one at the chunk boundaries: 0, 1, 1023, 1024, 1025, 2048 and 4097 pages. That's where off-by-one errors in the chunk arithmetic show up.
- **ThreadSanitizer.** The splitting helper doesn't depend on Windows write watching. So you can test it alone under TSan, in WSL or a Linux CI job.
- **Repeat** the equivalence test many times, because a race may need a particular timing.
- **Measure like the PR.** A standalone loop isolates the cost: fresh versus resident pages, one thread versus four. The game measurement checks what a player sees. Report ranges over several runs, and use the slowest frame, because a stall is what players notice.`,
    misconception: {
      claim: `Four threads make the work four times faster.`,
      correction: `Only the parallel part speeds up, and even that part still pays for thread start-up and shared resources. The hashing loop got about 2 to 4 times faster on four threads. The slowest frame improved much less, because the rest of the frame didn't change. Amdahl's law sets that ceiling before you measure anything.`,
    },
    recap: [
      `Each thread writes only its own pre-sized slots, and the caller reads them after \`join\`. So there are no shared writes and no locks. \`std::jthread\` joins automatically.`,
      `At least 1024 pages per thread keeps thread start-up small next to the work. At most 4 threads, and at most half the hardware threads, leaves cores for the emulator and the game.`,
      `The cost was mostly Windows faulting in fresh write-watched pages. The loop went from 33–67 ms to 12–20 ms, and the slowest frame from 73.7–113.0 ms to 63.5–79.6 ms.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Why does the parallel hashing need no mutex?`,
        answer: `Each thread writes a different, pre-sized set of slots, so no location is written by two threads. And the caller reads the slots only after every thread has joined, which orders all the writes before the reads. It's tempting to say "\`std::jthread\` locks for you". It doesn't: it only joins in its destructor, and that join provides the ordering.`,
      },
      {
        kind: 'scenario',
        question: `Using the PR's rule (at most 4 threads, at most half the hardware threads, at least 1024 pages per thread), how many threads hash a 600-page import on an 8-thread CPU? And a 10,000-page import on a CPU with 4 hardware threads?`,
        answer: `600 pages: 600 / 1024 rounds down to 0, and the rule never goes below 1, so the import stays on 1 thread: the calling thread.

10,000 pages on 4 hardware threads: take the smallest of 4, 4 / 2 = 2 and 10,000 / 1024 ≈ 9. That's 2 threads.

If you said 4 for the second case, you missed the half-the-hardware-threads limit, which is smaller than the cap here.`,
      },
      {
        kind: 'transfer',
        question: `An OESIS feature must compute SHA-256 hashes of 50,000 files for a compliance report. How would you reuse this pattern, and what would you measure before choosing a thread count?`,
        answer: `Pre-size a 50,000-entry result vector. Give each thread a contiguous index range, let each write only its own entries, and read the vector after joining. Keep a minimum batch size, so small reports stay single-threaded.

Then measure before choosing a thread count. File hashing may be limited by the disk rather than the CPU, so compare one thread against several, on a slow disk and on an SSD. More threads may not help.

A shared list filled with \`push_back\` under a mutex is the tempting wrong design. The writers take turns on the lock, and the file order is lost.`,
      },
    ],
    sources: [
      { title: 'AnyPS5 PR #10655: hash the pages of an import window on several threads', url: 'https://github.com/boykopovar/AnyPS5/pull/10655' },
      { title: 'cppreference: std::jthread', url: 'https://en.cppreference.com/w/cpp/thread/jthread' },
      { title: 'Microsoft Learn: VirtualAlloc (MEM_WRITE_WATCH)', url: 'https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualalloc' },
    ],
  },

  'concurrency-repeat': {
    minutes: 27,
    problem: `An agent reports: "Fixed the race in the parallel scan. All tests pass." It ran the suite once.

Last week, the same test failed about once in fifty CI runs. So even with no fix at all, a single run would pass 98% of the time. One green run tells you almost nothing. You need evidence that matches how rare the failure is.`,
    sections: [
      {
        title: 'Why one passing run proves little',
        body: `Why does a concurrency bug hide like this? It fails only when threads interleave in one particular way. The **scheduler** is the part of the OS that decides which thread runs on which core, and when. It makes different choices on every run, depending on load, core count and timing.

That's what makes a test flaky. A **flaky test** sometimes passes and sometimes fails on the same code. Flaky tests often show up first on CI. **CI**, short for continuous integration, is the set of servers that build and test every change automatically.

So how many passing runs are enough? Here's the math. If a test fails with probability *p* per run, the chance that *N* runs all pass anyway is \`(1 - p)^N\`.

| Failure rate *p* | Runs *N* | Chance all pass with the bug still present |
|---|---|---|
| 1 in 50 (2%) | 1 | 98% |
| 1 in 50 (2%) | 100 | about 13% |
| 1 in 50 (2%) | 150 | about 5% |
| 1 in 100 (1%) | 300 | about 5% |

Look at the second row. Even with the bug still present, 100 runs in a row all pass about 13% of the time.

A rough rule: run about 3 / p times. That pushes the chance of an all-green run with the bug still present down to about 5%, which is what people mean by 95% confidence. Check it against the table: for p = 2%, 3 / 0.02 = 150 runs, and the table says about 5%.

The rule gets expensive fast. A bug that fails once in a thousand runs needs thousands of runs. That's why repetition is paired with tools that don't depend on luck.`,
      },
      {
        title: 'Make rare failures happen more often',
        body: `Repetition works better when you help it along. Here are five ways:

- **Repeat with CTest.** \`ctest --repeat until-fail:100\` (CMake 3.17 or newer) runs each selected test up to 100 times and stops at the first failure. Three more flags help. \`-R\` selects tests by name. \`-j\` runs tests in parallel, which also adds CPU load. \`--output-on-failure\` prints the failing run's log:

\`\`\`
ctest -R ParallelHash --repeat until-fail:200 -j 8 --output-on-failure
\`\`\`

CTest also has \`--repeat until-pass:N\`. That one retries a failing test until it passes, which hides flakiness. Keep it for known infrastructure problems, and never use it as proof of a fix.
- **Repeat inside GoogleTest.** \`./tests --gtest_filter=ParallelHash.* --gtest_repeat=1000\`. Adding \`--gtest_shuffle\` randomizes the test order, which exposes tests that depend on leftovers from other tests.
- **Stress inside the test.** Loop the concurrent operation thousands of times. Use more threads than cores, and vary input sizes, including the chunk edges.
- **Widen the window.** A race shows up only when another thread's step lands in a short gap, such as the one between a load and its store. That gap is the window. In a test build, put a \`std::this_thread::yield()\` or a short sleep inside it. \`yield()\` asks the scheduler to run another thread now. Either one turns a rare interleaving into a common one.
- **Timeouts.** A deadlock hangs instead of failing, so give stress tests a CTest \`TIMEOUT\`.`,
      },
      {
        title: 'Sanitize: catch the race without the bad timing',
        body: `Repetition has a weakness. It needs the bad interleaving to actually happen, and to produce a visibly wrong result.

ThreadSanitizer needs less. It reports two unordered accesses as soon as both happen in a run, even when the output was correct. So one TSan run often catches what hundreds of normal runs miss.

\`\`\`
cmake -S . -B build-tsan -DCMAKE_BUILD_TYPE=RelWithDebInfo -DCMAKE_CXX_FLAGS=-fsanitize=thread
cmake --build build-tsan
ctest --test-dir build-tsan --repeat until-fail:20 --output-on-failure
\`\`\`

After a report, TSan sets exit code 66, which makes CTest mark the test failed. \`--test-dir\` needs CMake 3.20 or newer; with older versions, run \`ctest\` inside \`build-tsan\` instead.

The limits from the mutex lesson still apply:

- TSan sees only code that ran, so the tests must exercise the concurrent paths.
- It needs GCC or Clang, on Linux, macOS or WSL.
- It can't share a build with AddressSanitizer.`,
      },
    ],
    example: {
      title: 'Proving the parallel hash fix',
      steps: [
        `**Input.** \`ParallelHash.MatchesSingleThread\` failed about once in 50 CI runs. An agent changed the code, ran the test once, and it passed.`,
        `**Reproduce first.** On the code before the fix, run \`ctest -R ParallelHash --repeat until-fail:300 -j 8\`. Suppose it fails on run 37. Now you know the test can catch the bug.`,
        `**Sanitize.** Run the same test in a TSan build of the old code. Suppose TSan reports a race on a \`std::vector<bool>\` write at a chunk edge. The agent's change replaced it with \`std::vector<std::uint8_t>\`, which matches the report.`,
        `**Prove the fix.** On the fixed code, 300 of 300 repeats pass, and the TSan build reports nothing. Put both commands and their results in the PR description.`,
      ],
      result: `Now the evidence matches the bug. If a 2% failure were still present, 300 straight passes would happen only about 0.2% of the time. TSan pointed at the cause. And the test was shown to fail on the old code.

What about adding \`--repeat until-pass:3\` to CI instead? CI turns green. But a test that fails 2% of the time almost always passes within three tries, so the race ships.`,
    },
    agentMistake: `Agents under pressure to turn CI green tend to do one of four things:

- claim a fix after one run,
- add retries, such as \`until-pass\`, a retry decorator or a "rerun failed jobs" step,
- add sleeps, so threads happen to run in a safe order,
- silence a TSan report with a suppression file or \`__attribute__((no_sanitize("thread")))\`.

\`\`\`cpp
StartWorkers();
std::this_thread::sleep_for(std::chrono::milliseconds(100));   // "give the workers time"
EXPECT_EQ(Results().size(), 4u);
\`\`\`

Why is the sleep wrong? It only makes the bad order rarer. On a loaded CI machine, 100 ms may not be enough. Wait for the real event instead: join the threads, or use a condition variable with a predicate and a timeout.

In review, ask for repeat counts and a TSan run in the PR description. Reject sleep-based fixes. And require a written reason for every sanitizer suppression.`,
    verify: `- \`ctest --repeat until-fail:N\`, with N chosen from the failure rate: about 3 / p for 95% confidence. Add \`-j\` for extra load.
- A ThreadSanitizer build of the same tests, run in CI on Linux. A team that builds only on Windows can cover its cross-platform code with a WSL or Linux job.
- **Test the test.** Reintroduce the bug, or check out the old commit, and confirm the stress test fails within your N runs. A stress test that never fails on broken code proves nothing about fixed code.
- Record the evidence in the PR: the command, N, the number of passes and the TSan result.`,
    misconception: {
      claim: `If a test passed 100 times in a row, the race is fixed.`,
      correction: `For a bug that fails 2% of the time, 100 straight passes still happen about 13% of the time with the bug present. Choose N from the failure rate. Show that the test fails on the old code. And add a ThreadSanitizer run, which doesn't need the bad timing to occur.`,
    },
    recap: [
      `The chance that N runs all pass despite a bug is \`(1 - p)^N\`. About 3 / p runs give 95% confidence.`,
      `\`ctest --repeat until-fail:N\`, \`--gtest_repeat\`, stress loops and timeouts make rare failures visible. \`until-pass\` and sleeps hide them.`,
      `ThreadSanitizer reports races that happened in a run even when the results look right. And a stress test must be shown to fail on the broken code.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `What does \`ctest --repeat until-fail:100\` do, and how does it differ from \`until-pass:100\`?`,
        answer: `\`until-fail:100\` runs each test up to 100 times and stops at the first failure, so it hunts for a rare failure. \`until-pass:100\` retries a failing test until it passes, so it hides one. Never treat \`until-pass\` as evidence of a fix.`,
      },
      {
        kind: 'scenario',
        question: `A test fails about once in 100 runs. The agent ran it 20 times, all green, and says the bug is fixed. How much does that tell you, and what do you ask for?`,
        answer: `Very little. With the bug still present, 20 straight passes happen with probability \`0.99^20\`, about 82%. Ask for about 300 runs (3 / 0.01) with \`ctest --repeat until-fail:300\`, a TSan run, and proof that the same test fails on the old code.

Accepting the 20 runs because "all passed" is the tempting wrong call.`,
      },
      {
        kind: 'transfer',
        question: `Your OESIS team builds and tests only on Windows with MSVC. How do you get ThreadSanitizer coverage, and what covers the Windows-only code?`,
        answer: `Add a Linux or WSL job that builds the cross-platform parts with Clang or GCC and \`-fsanitize=thread\`, and runs their tests. OESIS is cross-platform, so much of its threading code can run there. For Windows-only paths, rely on stress loops with \`ctest --repeat\`, timeouts and lock-order review.

Don't go looking for a TSan switch in MSVC. MSVC offers \`/fsanitize=address\`, but no thread sanitizer.`,
      },
    ],
    sources: [
      { title: 'CMake: ctest(1) manual', url: 'https://cmake.org/cmake/help/latest/manual/ctest.1.html' },
      { title: 'Clang: ThreadSanitizer', url: 'https://clang.llvm.org/docs/ThreadSanitizer.html' },
      { title: 'GoogleTest: Advanced topics', url: 'https://google.github.io/googletest/advanced.html' },
    ],
  },
};
