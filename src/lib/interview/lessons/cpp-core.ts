import type { InterviewLessonSet } from '../lesson-types';

/**
 * Module 1 (C++ foundations) and Module 2 (memory and ownership) of the OPSWAT interview track.
 * Full programs in these lessons were compiled with g++ 13.3 (-std=c++20) on Ubuntu 24.04 under WSL,
 * and the sanitizer, linker and gdb output shown was captured from those runs (addresses and paths trimmed).
 */
export const cppCoreLessons: InterviewLessonSet = {
  'foundations-setup': {
    minutes: 25,
    problem: `Your first review task on an SDK team might be an agent's change to a file parser. The tests pass. But a C++ program can read past the end of a buffer and still pass its tests, because nothing in the language stops it. A **sanitizer** is a compiler option that adds checks to your program, so that a bug like this stops the program with a report instead of passing silently. Every later lesson needs a place where sanitizers actually work. You already have one, the WSL Ubuntu on your laptop. MinGW GCC, the Windows port of the GCC compiler that many Windows setups use, is not one.`,
    sections: [
      {
        title: 'What a sanitizer adds to your program',
        body: `In Python, \`v[3]\` on a 3-item list raises \`IndexError\`. In Dart it throws a \`RangeError\`. In C++, \`v[3]\` on a 3-element \`std::vector\` (the standard growable array, like a Dart \`List\`) does no check at all. It is **undefined behavior** (UB), which means the C++ standard makes no promise about what happens. The program may crash, may print garbage, or may appear to work.

\`\`\`cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 3};
    int i = 3;  // planted bug: the valid indexes are 0, 1 and 2
    std::cout << v[i] << '\\n';
}
\`\`\`

Built normally with g++ 13 on Ubuntu, this printed \`0\` and exited with status 0. Nothing told you anything was wrong.

**AddressSanitizer** (ASan) changes that. It has two parts:

1. **Compiler instrumentation.** The compiler inserts a small check before every memory read and write in your code.
2. **A runtime library.** The **heap** is memory a program requests while it runs; \`std::vector\` keeps its elements there. \`new\`, \`delete\`, \`malloc\` and \`free\` are the functions that hand out and give back heap memory, and the ASan library replaces them. It surrounds each block it hands out with poisoned bytes called **red zones**, and it keeps freed memory poisoned for a while.

When the program touches a red zone or freed memory, ASan stops it and prints a report. It finds out-of-bounds access, use-after-free and double free. On Linux it also reports **leaks**, memory that was never given back, at exit through a built-in part called **LeakSanitizer**. The documentation of Clang, the other major open-source C++ compiler besides GCC, gives a typical slowdown of about 2x, so ASan belongs in test builds, not in the shipped product.

Two more sanitizers appear later. **UndefinedBehaviorSanitizer** (UBSan) checks operations such as signed integer overflow, and **ThreadSanitizer** (TSan) finds data races between threads.

Both parts must exist for your **toolchain**, the compiler, linker and libraries you build with. MinGW GCC on Windows does not ship an ASan runtime library, so a build with \`-fsanitize=address\` there fails, usually at the link step, where the compiled code is joined with its libraries (the build lesson explains linking). Windows itself can run ASan through MSVC, Microsoft's compiler.`,
      },
      {
        title: 'Your main place, and two others',
        body: `| Place | ASan | UBSan | TSan | Use it for |
|---|---|---|---|---|
| WSL Ubuntu with g++ (already on your laptop) | Yes, with leak reports | Yes | Yes | Your main place: real tests, multi-file builds, CMake, gdb |
| Compiler Explorer (godbolt.org) | Yes | Yes | Use WSL | Zero setup: quick one-file experiments, and sharing a link |
| MSVC (Visual Studio 2022) | Yes, \`/fsanitize=address\` | No | No | The Windows-native option, for code that calls Windows APIs |

**WSL** (Windows Subsystem for Linux) runs a real Ubuntu inside Windows, and yours already has GCC 13.3. Type \`wsl\` in PowerShell or Git Bash to open the Ubuntu shell, go to your file, and build with sanitizers:

\`\`\`bash
wsl                                   # opens the Ubuntu shell
g++ -std=c++20 -g -fsanitize=address,undefined oob.cpp && ./a.out
\`\`\`

Without \`-o\`, g++ names the program \`a.out\`. \`-g\` adds debug information, so reports can name the file and line. Later lessons also use gdb, CMake, Clang and clang-tidy. When this lesson was checked, your Ubuntu had g++ but none of these four, so install them once inside Ubuntu with \`sudo apt update && sudo apt install -y gdb cmake clang clang-tidy\`. WSL is the only one of the three places that supports all three sanitizers, leak reports, gdb and CMake.

**Compiler Explorer** at https://godbolt.org needs no setup at all. It compiles code in your browser on Linux servers. Pick an x86-64 gcc or clang compiler, put these flags in the compiler options box, and turn on execution (an output option on the compiler pane, or a separate executor pane) so you see the program's output:

\`\`\`text
-std=c++20 -g -O1 -fsanitize=address,undefined -fno-omit-frame-pointer
\`\`\`

\`-O1\` is light optimization that keeps the sanitized program reasonably fast, and \`-fno-omit-frame-pointer\` keeps stack traces accurate. You can add both in WSL too.

**MSVC** is Microsoft's compiler, the Windows-native option. It supports ASan with \`/fsanitize=address\`, but not UBSan or TSan. Use it when the code under test calls Windows APIs that do not exist on Linux. In Visual Studio, the switch is in the project's Properties, under C/C++, General, Enable Address Sanitizer.`,
      },
      {
        title: 'Reading an ASan report',
        body: `This is the report for the program above, built in WSL with \`-g -O1 -fsanitize=address,undefined -fno-omit-frame-pointer\` (addresses and paths shortened):

\`\`\`text
==749818==ERROR: AddressSanitizer: heap-buffer-overflow on address 0x50200000001c ...
READ of size 4 at 0x50200000001c thread T0
    #0 0x55c1b0a97736 in main /home/you/oob.cpp:7
    ...
0x50200000001c is located 0 bytes after 12-byte region [0x502000000010,0x50200000001c)
allocated by thread T0 here:
    #0 ... in operator new(unsigned long)
    ...
    #7 ... in main /home/you/oob.cpp:5
SUMMARY: AddressSanitizer: heap-buffer-overflow /home/you/oob.cpp:7 in main
\`\`\`

Read it from the top, in four parts:

1. **The kind of bug.** \`heap-buffer-overflow\` means an access outside a block of heap memory.
2. **The access.** \`READ of size 4\` is one 4-byte \`int\` being read.
3. **Where it happened.** The lines starting with \`#\` are a **stack trace**, the chain of function calls that was active at that moment. \`#0\` is the innermost call. Here it is \`main\` at line 7, the \`std::cout << v[i]\` line.
4. **Which memory.** \`0 bytes after 12-byte region\` means the read started right after a 12-byte block, which holds the vector's three 4-byte ints. The \`allocated by\` trace shows the vector was created on line 5.

The program then exits with a non-zero status, so a test runner records a failure.`,
      },
    ],
    example: {
      title: 'Make ASan catch a planted out-of-bounds read',
      steps: [
        `Requirement: prove that your setup really runs ASan. Input: the 3-element vector program above, where \`v[i]\` with \`i = 3\` reads one \`int\` past the end.`,
        `Open \`wsl\` and build without sanitizers: \`g++ -std=c++20 -g oob.cpp -o oob && ./oob\`. It printed \`0\` and exited with status 0. The bug exists, and nothing reports it.`,
        `Decision: rebuild the same file with \`-g -O1 -fsanitize=address,undefined -fno-omit-frame-pointer\` and run it again. ASan stops the program with \`heap-buffer-overflow\`, \`READ of size 4\`, and frame \`#0\` at \`oob.cpp:7\`. You read the bug kind first, then the first frame in your own file.`,
        `Close alternative: add the same flag to a MinGW GCC build. With no ASan runtime, the build fails, usually at the link step. Another alternative is \`v.at(i)\`, which checks the index and throws \`std::out_of_range\`. That suits production code, but it only protects calls to \`at\`, while ASan checks every access, including \`[]\` and raw pointers.`,
      ],
      result: `Same source, two builds, two outcomes. The plain build printed a number and exited normally. The ASan build stopped at line 7 with a report and a non-zero exit status. Your setup is proven when a known bug fails loudly.`,
    },
    agentMistake: `You ask an agent to "add AddressSanitizer to the parser tests". It edits \`CMakeLists.txt\`, the file from which **CMake**, a build tool, generates the compiler and linker commands (the build lesson covers it):

\`\`\`cmake
target_compile_options(parser_test PRIVATE -fsanitize=address)
\`\`\`

The flag is only on the compile step. GCC and Clang also need it on the link step, which adds the ASan runtime. Without it, the link fails with errors such as \`undefined reference to __asan_stack_malloc_2\`, and a common next "fix" is to delete the flag, after which the tests pass with no checks at all. The correct change has both lines:

\`\`\`cmake
target_compile_options(parser_test PRIVATE -fsanitize=address -fno-omit-frame-pointer)
target_link_options(parser_test PRIVATE -fsanitize=address)
\`\`\`

How to catch it in review:

- Look for the flag on both the compile side and the link side.
- Run \`cmake --build build --verbose\` to see the real compiler and linker commands.
- Ask for a **canary test**, a test with a planted bug that is expected to fail under ASan. If the canary passes, the sanitizer is not active, whatever the agent says.`,
    verify: `**WSL Ubuntu (your main place):** open it with \`wsl\`, then:

\`\`\`bash
g++ -std=c++20 -g -O1 -fsanitize=address,undefined -fno-omit-frame-pointer oob.cpp -o oob
./oob; echo "exit status: $?"
\`\`\`

Pass condition: the report says \`heap-buffer-overflow\`, names \`oob.cpp:7\`, and the exit status is not 0.

**MSVC**, from a Developer Command Prompt for Visual Studio 2022:

\`\`\`bat
cl /std:c++20 /Zi /EHsc /fsanitize=address oob.cpp
oob.exe
\`\`\`

\`/Zi\` adds debug information and \`/EHsc\` turns on standard C++ exception handling. Run the program from the same prompt, because Windows has to find the ASan runtime DLL.

**Compiler Explorer:** paste the program, add the flags from the table, turn on execution, and read the report in the output pane.

**In CI:** register the canary with CTest (CMake's test runner) as expected to fail, using \`set_tests_properties(asan_canary PROPERTIES WILL_FAIL TRUE)\`. If the sanitizer is ever switched off, the canary program exits normally, CTest marks it as failed, and the build goes red.`,
    misconception: {
      claim: 'If the program runs without crashing and the tests pass, it has no memory bugs.',
      correction: `Undefined behavior has no required outcome, and "appears to work" is one of the possible outcomes. The out-of-bounds read above printed 0 and exited normally. A sanitizer turns that silent bug into a loud failure. It still only checks the code your tests actually run, so a bug on a path no test reaches stays hidden.`,
    },
    recap: [
      'A sanitizer is compiler instrumentation plus a runtime library. Both must exist for your toolchain, and MinGW GCC on Windows has no ASan runtime.',
      'Use your WSL Ubuntu for real builds with ASan, UBSan, TSan and leak reports, Compiler Explorer for zero-setup one-file checks, and MSVC with `/fsanitize=address` (ASan only) for Windows-only code.',
      'Read an ASan report in order: bug kind, access size, first frame in your own code, then where the memory was allocated.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'Why does adding `-fsanitize=address` to a MinGW GCC build on Windows not give you AddressSanitizer?',
        answer: `ASan needs compiler instrumentation and also a runtime library that manages the red zones and prints reports. MinGW GCC does not ship that runtime for Windows, so the build fails, usually when linking. The nearest wrong answer is "Windows cannot run ASan". MSVC runs ASan on Windows with \`/fsanitize=address\`, so the limit is in the toolchain.`,
      },
      {
        kind: 'scenario',
        question: 'You must check two changes: a multi-threaded scan queue for data races, and a helper that reads the Windows registry (the Windows settings database) for heap overflows. Where do you run each check?',
        answer: `Run the scan queue under ThreadSanitizer in WSL, because TSan works with GCC and Clang on Linux and MSVC does not support it. Run the registry helper with MSVC and \`/fsanitize=address\`, because the registry API exists only on Windows, so that code cannot run in WSL. The nearest wrong answer is to run both in MSVC. That gives ASan for the registry helper but no race detection at all.`,
      },
      {
        kind: 'transfer',
        question: 'An agent reports "ASan clean" for the parser tests. What one extra test would make you trust that claim, and why?',
        answer: `A canary test with a planted bug, such as the out-of-bounds read from this lesson, built with the same flags as the parser tests. If ASan is active, the canary fails with a report. If it passes, the flag was dropped somewhere, and "clean" meant "not checked". Re-running the parser tests several times is the nearest wrong idea, because repeating a build without ASan proves nothing.`,
      },
    ],
    sources: [
      { title: 'Clang: AddressSanitizer', url: 'https://clang.llvm.org/docs/AddressSanitizer.html' },
      { title: 'Microsoft Learn: AddressSanitizer (MSVC)', url: 'https://learn.microsoft.com/en-us/cpp/sanitizers/asan' },
      { title: 'GCC: Program Instrumentation Options', url: 'https://gcc.gnu.org/onlinedocs/gcc/Instrumentation-Options.html' },
    ],
  },

  'foundations-syntax': {
    minutes: 30,
    problem: `An agent writes a loop that marks every scan result as reported. The code compiles, and the test fails, because nothing was marked. In Dart or Python the same loop works, since the loop variable there refers to the object in the list. In C++ the loop variable was a separate copy. Most early C++ surprises for a Dart or Python developer come from a few differences like this one, and you need to spot them quickly in a diff.`,
    sections: [
      {
        title: 'Objects are values by default',
        body: `In Dart and Python, a variable holds a **reference**, a handle that points to an object stored elsewhere. \`b = a\` gives you two names for one object, so a change made through \`b\` is visible through \`a\`.

In C++, a variable of a class type *is* the object. \`Point b = a;\` creates a second, separate object with the same values. This is called **value semantics**. When you want to refer to an existing object instead, you say so with a reference or a pointer:

- A **reference** (\`Point&\`) is another name for an existing object. It must be attached when it is declared, and it cannot be moved to a different object later.
- A **pointer** (\`Point*\`) is a variable that holds the memory address of an object. \`&a\` gives the address of \`a\`, and \`p->y\` reaches a member through the pointer. A pointer can also be \`nullptr\`, which means it points to nothing.

In the code below, a \`struct\` is a class whose members are public by default. \`std::cout << x\` prints \`x\`. The \`std::\` prefix is the **namespace** of the standard library, a named group that keeps its names apart from yours, much like a Dart import prefix.

\`\`\`cpp
#include <iostream>

struct Point { int x; int y; };

int main() {
    Point a{1, 2};        // x = 1, y = 2
    Point b = a;          // copy: b is a separate Point with the same values
    b.x = 99;
    std::cout << a.x << ' ' << b.x << '\\n';   // 1 99

    Point& r = a;         // reference: r is another name for a
    r.x = 7;
    std::cout << a.x << '\\n';                 // 7

    Point* p = &a;        // pointer: holds the address of a
    p->y = 5;
    std::cout << a.y << '\\n';                 // 5
}
\`\`\`

Function parameters follow the same rule. A parameter declared as \`std::vector<int> v\` receives a copy. The Python function \`def add(v): v.append(4)\` changes the caller's list. The first C++ function below does not.

\`\`\`cpp
#include <iostream>
#include <vector>

void add_by_value(std::vector<int> v) { v.push_back(4); }
void add_by_ref(std::vector<int>& v)  { v.push_back(4); }

int main() {
    std::vector<int> v = {1, 2, 3};
    add_by_value(v);
    std::cout << v.size() << '\\n';   // 3: the function changed its own copy
    add_by_ref(v);
    std::cout << v.size() << '\\n';   // 4
}
\`\`\``,
      },
      {
        title: 'Static types, fixed sizes, no garbage collector',
        body: `C++ checks types when it compiles, like Dart and unlike Python. \`auto x = 1;\` asks the compiler to work out the type, which is \`int\`, and \`x\` stays an \`int\` forever. It is similar to Dart's \`var\`.

Built-in number types have fixed sizes. \`int\` is usually 32 bits. \`std::int64_t\` is exactly 64 bits. \`std::size_t\` is the unsigned type used for sizes and indexes. A Python \`int\` grows without limit, so values that are safe in Python can overflow in C++.

Local variables of built-in types are not set for you. After \`int count;\` the variable holds whatever bytes were already in that memory, and reading it before assigning a value is undefined behavior in C++17 and C++20. Always write \`int count = 0;\`.

There is no garbage collector. Each object is destroyed at a known point, usually the closing brace of the block that created it, and at that moment its **destructor** runs. A destructor is a special **member function** (a function that belongs to a class, like a method in Dart or Python), written \`~Type()\`, that releases what the object holds.

| | Dart | Python | C++ |
|---|---|---|---|
| \`b = a\` with an object | Same object | Same object | A copy, unless \`b\` is a reference or pointer |
| Passing to a function | Passes the reference | Passes the reference | Copies, unless the parameter is \`T&\` or \`T*\` |
| When types are checked | Compile time | Run time | Compile time |
| Cleanup | Garbage collector | Reference counting plus a cycle collector (CPython) | Destructor at a known point |
| Reading an unassigned local | Compile error | Error at run time | Compiles for \`int\`, and it is UB |
| Using other files | \`import\` | \`import\` | \`#include\` pastes a header |`,
      },
      {
        title: 'Headers and source files',
        body: `C++ code is usually split into two kinds of file:

- A **header** (\`.h\` or \`.hpp\`) holds **declarations**. A declaration says that a name exists and what its type is, for example a function's name, parameters and return type.
- A **source file** (\`.cpp\`) holds **definitions**, which are the actual function bodies.

\`\`\`cpp
// scan.h
#pragma once
#include <string>
#include <vector>

int count_threats(const std::vector<std::string>& verdicts);   // declaration
\`\`\`

\`\`\`cpp
// scan.cpp
#include "scan.h"

int count_threats(const std::vector<std::string>& verdicts) {  // definition
    int n = 0;
    for (const std::string& v : verdicts) {
        if (v == "infected") ++n;
    }
    return n;
}
\`\`\`

The \`for (const std::string& v : verdicts)\` line is a **range-for** loop, like Dart's \`for (final v in verdicts)\`. The \`&\` makes \`v\` a reference to each element, and \`const\` means the loop only reads.

\`#include "scan.h"\` copies the text of the header into the file at that line, before compiling. Dart's and Python's \`import\` load a module by name, while C++ \`#include\` is plain text pasting. \`#pragma once\` stops the same header from being pasted twice into one file. The next lesson shows how separately compiled \`.cpp\` files are joined into one program.`,
      },
    ],
    example: {
      title: 'Find why the "mark as reported" loop did nothing',
      steps: [
        `Input: \`std::vector<ScanResult> results\` with three items, each with \`reported = false\`. The agent's loop is \`for (auto r : results) { r.reported = true; }\`. The test checks \`results[0].reported\` and fails.`,
        `Reason: \`auto r\` declares a new \`ScanResult\` on every pass, copied from the element. The assignment changes that copy, and the copy is destroyed at the end of the pass. The vector never changes.`,
        `Decision: change the loop to \`for (auto& r : results)\`. Now \`r\` is a reference, another name for the element inside the vector, so the assignment changes the element. The test passes.`,
        `Close alternative: \`for (const auto& r : results)\`. It also avoids the copy, but \`const\` forbids changes through \`r\`, so \`r.reported = true\` does not compile. That form is right for loops that only read, and wrong for this one.`,
      ],
      result: `With \`auto&\`, all three elements end with \`reported == true\` and the test passes. A Dart or Python reader misses this bug, because in those languages the loop variable always refers to the element itself.`,
    },
    agentMistake: `A getter that returns a copy, and a caller that changes the copy. In a \`class\`, members after \`public:\` can be used by any code, and members after \`private:\` only by the class's own member functions. A trailing underscore, as in \`sigs_\`, is a common naming habit for private data.

\`\`\`cpp
#include <string>
#include <vector>

class Engine {
public:
    // The const after () promises this function does not change the Engine.
    std::vector<std::string> signatures() const { return sigs_; }   // returns a copy
private:
    std::vector<std::string> sigs_;
};

// Agent's code, meant to add a signature to the engine:
void add_signature(Engine& engine, const std::string& new_sig) {
    engine.signatures().push_back(new_sig);   // adds to a temporary copy, which is then destroyed
}
\`\`\`

This compiles without a warning and does nothing. A Python developer reads it like \`engine.signatures.append(new_sig)\`, which would change the engine's own list.

How to catch it in review:

- Look at the return type. \`std::vector<std::string>\` with no \`&\` is a new copy for the caller.
- Be suspicious of any call that modifies the result of a function that returns by value.
- Ask for a test that checks the engine's state after the call, for example that the signature count went up by one.

The usual fix is a member function of \`Engine\`, such as \`void add_signature(const std::string& sig)\`, that changes \`sigs_\` directly.`,
    verify: `Test the effect, not only that the code compiles. For value-versus-reference bugs, the useful assertion is about state after the call:

\`\`\`cpp
#include <cassert>
#include <vector>

struct ScanResult { bool reported = false; };

void mark_all_reported(std::vector<ScanResult>& results) {
    for (auto& r : results) r.reported = true;   // with "auto r" the assert below fails
}

int main() {
    std::vector<ScanResult> results(3);
    mark_all_reported(results);
    assert(results[0].reported && results[2].reported);
}
\`\`\`

Run it in WSL with \`g++ -std=c++20 -g test.cpp -o test && ./test\`. \`assert\` stops the program with a message when its condition is false.`,
    misconception: {
      claim: '`auto` copies the exact type, so `auto x = v[0];` gives you a reference to the first element.',
      correction: `\`v[0]\` does return a reference, but \`auto\` drops the reference (and any top-level \`const\`) when it works out the type. \`auto x = v[0];\` makes a copy, so changes to \`x\` do not reach the vector. Write \`auto& x = v[0];\` to change the element, or \`const auto& x = v[0];\` to read it without copying.`,
    },
    recap: [
      'A C++ variable of class type is the object itself. `=` and by-value parameters copy. Use `&` (reference) or `*` (pointer) to refer to an existing object.',
      'Types are fixed at compile time, number types have fixed sizes, and built-in locals are not set for you.',
      'Headers declare, `.cpp` files define, and `#include` pastes text.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'After `std::string a = "x"; std::string b = a; b += "y";` in C++, what is `a`? What does the Python version with lists, `a = ["x"]; b = a; b.append("y")`, leave in `a`?',
        answer: `In C++, \`a\` is still \`"x"\`, because \`b\` is a separate copy. In Python, \`a\` becomes \`["x", "y"]\`, because \`b\` is a second name for the same list. The nearest wrong idea is that strings are a special case in C++. They are not. Every class type, including \`std::vector\` and your own structs, is copied by \`=\`.`,
      },
      {
        kind: 'scenario',
        question: 'An agent changes `void apply(Policy p)` to `void apply(Policy& p)` "for performance". The function only reads `p`. What do you ask for, and why?',
        answer: `Ask for \`const Policy&\`. It avoids the copy just like \`Policy&\`, and \`const\` promises that \`apply\` will not change the caller's policy, which the compiler enforces. Plain \`Policy&\` lets \`apply\` modify the caller's object, and it cannot accept a \`const\` policy or a temporary. Keeping \`Policy p\` by value is the nearest alternative. It is fine for small types, but it copies every member of a large \`Policy\` on each call.`,
      },
      {
        kind: 'transfer',
        question: 'This Python function is ported to C++: `def reset(counters): counters.clear()`. The agent writes `void reset(std::map<std::string, int> counters) { counters.clear(); }`, where `std::map` is a sorted dictionary. What happens, and what test would show it?',
        answer: `The C++ function clears its own copy of the map, and the caller's map is unchanged, because the parameter is a value. The Python function cleared the caller's dictionary through a shared reference. The fix is \`std::map<std::string, int>& counters\`. A test that fills a map, calls \`reset\`, and asserts \`counters.empty()\` fails before the fix and passes after it. A test that only checks that \`reset\` runs without error would pass both versions.`,
      },
    ],
    sources: [
      { title: 'cppreference: Reference declaration', url: 'https://en.cppreference.com/w/cpp/language/reference' },
      { title: 'cppreference: Copy constructors', url: 'https://en.cppreference.com/w/cpp/language/copy_constructor' },
      { title: 'cppreference: Placeholder type specifiers (auto)', url: 'https://en.cppreference.com/w/cpp/language/auto' },
    ],
  },

  'foundations-build': {
    minutes: 30,
    problem: `An agent adds a new function to a scanner library. Every file compiles, and the build still fails with \`undefined reference to count_threats(...)\`. Dart and Python have no separate link step, so this message has no equivalent there. It does not mean the C++ syntax is wrong. It means the separately built pieces were not joined correctly. To review build changes, you need to know which tool runs when, and which tool produced an error.`,
    sections: [
      {
        title: 'Three tools, in order',
        body: `Building a C++ program runs three tools over your files. The step-through diagram after these sections shows the same pipeline, with a function named \`is_protected()\`.

1. The **preprocessor** handles lines that start with \`#\`. \`#include\` pastes a file's text in place. \`#define\` creates a text replacement called a **macro**. \`#ifdef _WIN32\` keeps or removes code depending on the platform, which is how one cross-platform codebase holds Windows-only and Linux-only parts. The output is a **translation unit**, which is one \`.cpp\` file with every include pasted in. A file that only includes \`<iostream>\` expands to about 43,000 lines with GCC 13.
2. The **compiler** turns one translation unit into one **object file** (\`.o\` on Linux and macOS, \`.obj\` on Windows). An object file holds machine code plus a table of **symbols**, the names of the functions and global variables it defines and of the ones it uses without defining. Each \`.cpp\` file is compiled on its own. To compile a call to a function, the compiler only needs the function's declaration.
3. The **linker** reads all the object files and **libraries** (packaged collections of compiled object files, such as the C++ standard library), matches every used symbol to exactly one definition, and writes the executable or library.

Take \`scan.h\` and \`scan.cpp\` from the previous lesson, plus this \`main.cpp\`:

\`\`\`cpp
// main.cpp
#include <iostream>
#include "scan.h"

int main() {
    std::vector<std::string> verdicts = {"clean", "infected", "infected"};
    std::cout << count_threats(verdicts) << '\\n';
}
\`\`\`

\`\`\`bash
g++ -std=c++20 -c main.cpp -o main.o    # -c: preprocess and compile only, no link
g++ -std=c++20 -c scan.cpp -o scan.o
g++ main.o scan.o -o app                # link the two object files
./app                                   # prints 2
\`\`\`

You can look at the symbol tables with \`nm -C\` (\`-C\` turns the encoded names back into readable C++). \`T\` means "defined here" and \`U\` means "used here, defined somewhere else":

\`\`\`text
$ nm -C scan.o | grep count_threats
0000000000000000 T count_threats(std::vector<...> const&)
$ nm -C main.o | grep count_threats
                 U count_threats(std::vector<...> const&)
\`\`\``,
      },
      {
        title: 'Declarations, definitions and "undefined reference"',
        body: `A declaration is a promise that a definition exists somewhere. The compiler trusts the promise, and the linker checks it. If you leave \`scan.o\` out of the link step, the linker finds the \`U\` entry in \`main.o\` and no matching \`T\` anywhere:

\`\`\`text
$ g++ main.o -o app
/usr/bin/ld: main.o: in function \`main':
main.cpp:(.text+0x6f): undefined reference to \`count_threats(std::vector<...> const&)'
collect2: error: ld returned 1 exit status
\`\`\`

MSVC reports the same problem as \`LNK2019: unresolved external symbol\`.

The name in the message includes the parameter types. C++ allows **overloading**, which means two functions may share a name if their parameters differ, so the compiler encodes the parameter types into each symbol. This is called **name mangling**. It has a surprising effect. If the header declares \`bool is_signed(const std::string& path);\` and the \`.cpp\` defines \`bool is_signed(std::string path)\`, both files compile, but they describe two different functions, and the link fails.

Common causes of "undefined reference":

- The \`.cpp\` file with the definition is not part of the build.
- A library is not linked to the target that uses it.
- The declaration and the definition have different parameter types.
- The function was declared and never written.

The opposite error is "multiple definition" (MSVC: \`LNK2005\`). It appears when a function body is placed in a header without the \`inline\` keyword and two \`.cpp\` files include that header. The **One Definition Rule** says a normal function must be defined exactly once in the whole program. \`inline\` tells the compiler and linker that identical copies in several files are allowed and are the same function.`,
      },
      {
        title: 'CMake: the build file you will actually read',
        body: `Large projects do not type g++ commands by hand. **CMake** reads a file called \`CMakeLists.txt\` and generates the real build files for each platform, such as Makefiles or Ninja files on Linux and Visual Studio projects on Windows. That is why many cross-platform C++ projects use it. Each \`add_library\` or \`add_executable\` line creates a **target**, a named thing to build.

\`\`\`cmake
cmake_minimum_required(VERSION 3.20)
project(scanner CXX)
set(CMAKE_CXX_STANDARD 20)

add_library(scan scan.cpp)                      # a library target built from scan.cpp
add_executable(app main.cpp)                    # the program
target_link_libraries(app PRIVATE scan)         # link app against scan (PRIVATE: only app needs it)

enable_testing()                                # turn on CTest, CMake's test runner
add_executable(scan_test scan_test.cpp)         # the new test target
target_link_libraries(scan_test PRIVATE scan)   # test the same library the app uses
add_test(NAME scan_test COMMAND scan_test)      # register it with CTest
\`\`\`

The test itself can be a plain program. CTest counts a non-zero exit status as a failure:

\`\`\`cpp
// scan_test.cpp
#include <cstdlib>
#include <iostream>
#include "scan.h"

int main() {
    if (count_threats({"clean", "infected", "infected"}) != 2) {
        std::cerr << "FAIL: expected 2 threats\\n";   // std::cerr prints to the error output
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
\`\`\`

\`\`\`bash
cmake -S . -B build                          # configure: generate build files in ./build
cmake --build build                          # compile and link every target
ctest --test-dir build --output-on-failure   # run the registered tests
\`\`\`

Real projects usually use a test framework such as GoogleTest. The shape is the same: an executable target, a link to the library under test, and a registration step (\`gtest_discover_tests\` instead of \`add_test\`).`,
      },
    ],
    example: {
      title: 'Add a test target and read the failure',
      steps: [
        `Requirement: \`scan_test\` must build and run under \`ctest\`. Input: a \`CMakeLists.txt\` that already builds the \`scan\` library and \`app\`. You add \`enable_testing()\`, \`add_executable(scan_test scan_test.cpp)\` and \`add_test(NAME scan_test COMMAND scan_test)\`.`,
        `First attempt: you forget \`target_link_libraries(scan_test PRIVATE scan)\`. \`scan_test.cpp\` compiles, because it includes \`scan.h\` and so has the declaration. The link fails with \`undefined reference to count_threats(...)\`. Decision: this is a link error, so you look at what is linked, not at the C++ syntax.`,
        `Fix: add the \`target_link_libraries\` line, then run \`cmake --build build\` and \`ctest --test-dir build --output-on-failure\`. CTest prints \`100% tests passed, 0 tests failed out of 1\`.`,
        `Close alternative: \`add_executable(scan_test scan_test.cpp scan.cpp)\`. It links, but it compiles \`scan.cpp\` a second time inside the test, so the test checks a separate copy of the code. That copy can drift from the library the app ships, for example when the library later gets different compile flags. Linking the \`scan\` target tests what you ship.`,
      ],
      result: `The test target builds, links against the same \`scan\` library as the app, and CTest reports one passing test. The "undefined reference" was fixed in the build file, without touching any C++.`,
    },
    agentMistake: `The agent sees "undefined reference" in a test build and "fixes" it in C++:

\`\`\`cpp
// scan_test.cpp, added by the agent to make the link succeed
#include <string>
#include <vector>

int count_threats(const std::vector<std::string>&) { return 2; }
\`\`\`

The link now succeeds and the test passes, but it is testing this stub, not the real function. A second version of the same mistake is moving a function body into a header without \`inline\`. That fixes one link error and causes "multiple definition" as soon as a second \`.cpp\` file includes the header.

How to catch it in review:

- A link error is normally fixed in the build: a missing source file, a missing \`target_link_libraries\`, or a signature mismatch. Be suspicious when the diff adds function bodies instead.
- A test file should never define a production function.
- Ask the agent to quote the exact linker message and to say which target was missing which symbol.`,
    verify: `To see what CMake really runs, including every flag:

\`\`\`bash
cmake --build build --verbose
\`\`\`

To check whether a library defines a symbol (\`T\`) or only uses it (\`U\`):

\`\`\`bash
nm -C build/libscan.a | grep count_threats
\`\`\`

On Windows with MSVC, \`dumpbin /symbols\` on an \`.obj\` file gives similar information.

To prove the new test target is real, break it on purpose. Change the expected value in \`scan_test.cpp\` to 3 and confirm that \`ctest --test-dir build --output-on-failure\` reports a failure with your \`FAIL\` message. Then change it back.`,
    misconception: {
      claim: 'Including `scan.h` makes `count_threats` available, the same way `import` does in Python.',
      correction: `\`#include\` only pastes the declaration, which is enough for the compiler. The definition lives in \`scan.cpp\`, and it reaches the program only if \`scan.cpp\` is compiled and its object file or library is linked. A Python \`import\` loads the module's code. A C++ \`#include\` never adds a \`.cpp\` file to the build.`,
    },
    recap: [
      'The preprocessor pastes and selects text, the compiler turns each `.cpp` into an object file on its own, and the linker joins them and matches every used symbol to one definition.',
      '"Undefined reference" means a symbol was declared and used, but no linked file defines it. Fix the build or the signature, never with a stub.',
      'A CMake test target needs `add_executable`, `target_link_libraries` to the real library, and `add_test`.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'Which step reports `undefined reference`, and what does it mean?',
        answer: `The linker. It means some object file uses a symbol, but none of the object files or libraries being linked defines it. The nearest wrong answer is the compiler. The compiler only needs a declaration, and when the declaration is missing it reports a different error, such as "'count_threats' was not declared in this scope".`,
      },
      {
        kind: 'scenario',
        question: 'A header declares `bool is_signed(const std::string& path);` and the `.cpp` defines `bool is_signed(std::string path) { ... }`. Both files compile. What happens at the link step, and why?',
        answer: `The link fails with "undefined reference to is_signed(... const&)", which GCC prints with the full type names. The parameter types are part of the symbol because of overloading, so the by-value definition is a different function, and the by-reference declaration has no definition. Fix it by making the two signatures match. The nearest wrong idea is that the compiler converts one into the other. Conversions happen at call sites, between declared functions. The linker only matches exact symbols.`,
      },
      {
        kind: 'transfer',
        question: 'An SDK header has `#ifdef _WIN32 ... #else ... #endif` around two versions of a function. An agent\'s change compiles, links and passes tests on Linux CI. Why could the Windows build still fail, and what catches it?',
        answer: `The preprocessor removed the Windows branch before the Linux compiler ever saw it, so that code was never compiled, linked or tested. Only a build on Windows checks it, so the fix is a CI job for each platform. The nearest wrong belief is "if it compiles on one platform, it compiles on all". With the preprocessor, each platform compiles different text.`,
      },
    ],
    sources: [
      { title: 'cppreference: Phases of translation', url: 'https://en.cppreference.com/w/cpp/language/translation_phases' },
      { title: 'cppreference: Definitions and the One Definition Rule', url: 'https://en.cppreference.com/w/cpp/language/definition' },
      { title: 'CMake: add_test', url: 'https://cmake.org/cmake/help/latest/command/add_test.html' },
    ],
  },

  'foundations-debugging': {
    minutes: 30,
    problem: `A test in the scanner suite dies with \`Segmentation fault\` and no other message. An agent proposes a fix within a minute: wrap the loop in \`try\`/\`catch\` and add a null check. The test goes green, and nobody knows which line crashed or why a null pointer was there. On a security SDK, a crash you hide is often an input-handling bug you keep, so you find the faulting line yourself before you accept a fix.`,
    sections: [
      {
        title: 'What a crash is',
        body: `A **segmentation fault** (Linux and macOS) or an **access violation** (Windows, exception code \`0xC0000005\`) happens when a program touches memory the operating system has not given it, such as address 0 or memory that was already returned. The operating system stops the process. On Linux it does this by sending a **signal**, a notification from the operating system to a process, named \`SIGSEGV\`. In a Linux shell the exit status is then 139, which is 128 plus signal number 11.

In Python, \`None.version\` raises \`AttributeError\` and prints a traceback. In Dart, null safety rejects most null accesses at compile time, and a failed \`!\` check at run time throws an error you can catch. In standard C++, **dereferencing** a null pointer (following it with \`*p\` or \`p->x\`) is undefined behavior, not an exception. \`try\`/\`catch\` only catches objects thrown with \`throw\`, so \`catch (...)\` does not catch a segmentation fault. (MSVC has a non-standard compiler option that changes this on Windows. Do not rely on it.) You also get no traceback unless a tool prints one.

Here is a crash to investigate. Each \`Engine*\` in the list should point to a loaded engine, and \`nullptr\` stands for one that failed to load:

\`\`\`cpp
#include <iostream>
#include <string>
#include <vector>

struct Engine { std::string name; int version; };

int total_version(const std::vector<Engine*>& engines) {
    int sum = 0;
    for (const Engine* e : engines) {
        sum += e->version;              // line 10
    }
    return sum;
}

int main() {
    Engine a{"av-one", 3};
    std::vector<Engine*> engines = {&a, nullptr};   // the second engine failed to load
    std::cout << total_version(engines) << '\\n';     // line 18
}
\`\`\`

Built with \`g++ -std=c++20 -g -O0 crash.cpp -o crash\` and run, it prints nothing and exits with status 139.`,
      },
      {
        title: 'Reading a stack trace',
        body: `A **stack trace** (also called a backtrace) lists the function calls that were active when the program stopped. Frame \`#0\` is the innermost call, where execution stopped. Frame \`#1\` is the function that called it, and so on down to \`main\`. Python prints its traceback in the opposite order, with the innermost call last.

Building the same file with \`-fsanitize=address\` makes the crash print a trace (paths shortened):

\`\`\`text
==753720==ERROR: AddressSanitizer: SEGV on unknown address 0x000000000020 ...
==753720==The signal is caused by a READ memory access.
==753720==Hint: address points to the zero page.
    #0 ... in total_version(std::vector<Engine*> const&) crash.cpp:10
    #1 ... in main crash.cpp:18
\`\`\`

How to read it:

- Start at \`#0\` and move down to the first frame in your own code. Frames inside \`std::\` or the C library are rarely the cause.
- A tiny address such as \`0x20\` usually means "null pointer plus a field offset". \`0x20\` is 32. In GCC's library a \`std::string\` takes 32 bytes, so \`version\` sits 32 bytes into \`Engine\`, and \`e->version\` with \`e == nullptr\` reads address 32.
- File names and line numbers appear only with \`-g\`. Build with \`-O0\` while debugging, because optimization can remove or merge variables.`,
      },
      {
        title: 'A debugger: breakpoints and variables',
        body: `A **debugger** runs your program under its control, so you can stop it and look inside. A **breakpoint** is a line where the debugger pauses before running it. In WSL the debugger is **gdb**:

\`\`\`text
$ gdb ./crash
(gdb) run
Program received signal SIGSEGV, Segmentation fault.
0x0000555555556350 in total_version (engines=...) at crash.cpp:10
10	        sum += e->version;
(gdb) bt
#0  0x0000555555556350 in total_version (engines=...) at crash.cpp:10
#1  0x000055555555645a in main () at crash.cpp:18
(gdb) print e
$1 = (const Engine *) 0x0
(gdb) print *e
Cannot access memory at address 0x0
(gdb) frame 1
#1  0x000055555555645a in main () at crash.cpp:18
18	    std::cout << total_version(engines) << '\\n';
(gdb) print engines
$2 = std::vector of length 2, capacity 2 = {0x7fffffffde90, 0x0}
\`\`\`

The last line relies on the standard library's gdb printers, which a normal Ubuntu install loads automatically. Addresses differ from run to run.

| Goal | gdb | Visual Studio |
|---|---|---|
| Start the program | \`run\` | F5 |
| Show the stack trace | \`bt\` | Call Stack window |
| Move to a caller's frame | \`frame 1\` | Double-click a Call Stack row |
| Show variables | \`print e\`, \`info locals\` | Locals and Watch windows |
| Pause at a line | \`break crash.cpp:10\` | F9 on the line |
| Run one line, stepping over calls | \`next\` | F10 |
| Run one line, stepping into calls | \`step\` | F11 |
| Run to the next breakpoint | \`continue\` | F5 |

For agent work, gdb can run without any interaction and print the trace, so an agent or a CI job can attach it to a bug report:

\`\`\`bash
gdb -batch -ex run -ex bt --args ./crash
\`\`\``,
      },
    ],
    example: {
      title: 'From crash to fix, in order',
      steps: [
        `Reproduce: build with \`-g -O0\` and run. The program exits with status 139 and prints nothing. It crashes on every run, so a debugger will show it.`,
        `Find the line: \`gdb -batch -ex run -ex bt --args ./crash\` stops at \`crash.cpp:10\`, \`sum += e->version;\`, and \`print e\` shows \`0x0\`. The faulting line is 10, and \`e\` is null there.`,
        `Find where the bad value came from: \`frame 1\` moves to \`main\`, and \`print engines\` shows that the second element is \`0x0\`. It was put there on line 17 for an engine that failed to load. Decision: the real question is what a scan should do when an engine fails to load. Here, the loader should report the failure and leave that engine out of the list, so \`total_version\` only ever sees loaded engines.`,
        `Lock it with a test first: a test that builds the list after a failed load crashes before the fix and passes after it. Close alternative: add \`if (!e) continue;\` inside \`total_version\` and stop there. The crash goes away, but a failed engine load is now silent, and the total is quietly wrong. A null check is fine as extra defense, but only after you know why the null exists.`,
      ],
      result: `You can now say which line crashed (\`crash.cpp:10\`), which value was wrong (\`e == nullptr\`), where it came from (an engine that failed to load), and which test proves the fix. That is the standard to hold an agent's crash fix to.`,
    },
    agentMistake: `The agent's fix for the crash:

\`\`\`cpp
int total_version(const std::vector<Engine*>& engines) {
    int sum = 0;
    try {
        for (const Engine* e : engines) {
            sum += e->version;
        }
    } catch (...) {
        return 0;   // meant to "handle the crash"
    }
    return sum;
}
\`\`\`

This does not work. A null dereference is undefined behavior, not a thrown C++ exception, so \`catch (...)\` never runs and the program still crashes. If the agent then also adds \`if (e)\` to make the test pass, the \`try\`/\`catch\` becomes dead code and the failed engine load is hidden.

How to catch it in review:

- Ask "which line crashed, and what was the bad value?" A crash fix with no stack trace and no reproducing test is a guess.
- Treat \`try\`/\`catch\` added around pointer code as a red flag.
- Ask for the regression test to be committed first, failing, and then the fix that makes it pass.`,
    verify: `1. Reproduce with a debug build: \`g++ -std=c++20 -g -O0 crash.cpp -o crash && ./crash; echo $?\`. A status of 139 means SIGSEGV.
2. Get the trace without an interactive session: \`gdb -batch -ex run -ex bt --args ./crash\`. On Windows, open the project in Visual Studio, press F5, and read the Call Stack window when it stops on the access violation.
3. Or let ASan print it: rebuild with \`-fsanitize=address\` and run.
4. Write the regression test, watch it fail on the old code, apply the fix, and watch it pass. Run it under ASan as well.`,
    misconception: {
      claim: 'Frame `#0` of the stack trace is where the bug is, so the fix goes on that line.',
      correction: `Frame \`#0\` is where the bad access happened. The bug is often earlier, where the bad value was created. In this lesson the crash is on line 10, but the null pointer was put into the list on line 17. Use \`frame\` and \`print\` to walk back to where the value came from before you decide where to fix.`,
    },
    recap: [
      'A segmentation fault or access violation is the operating system stopping an invalid memory access. In standard C++ it is not an exception, and `try`/`catch` does not catch it.',
      'Read a stack trace from `#0` down to the first frame in your own code. A tiny address usually means a null pointer plus a field offset.',
      'A good crash fix names the line, the bad value and where the value came from, and comes with a regression test that failed first.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'Why does wrapping code in `try { ... } catch (...) {}` not stop a null-pointer crash in standard C++?',
        answer: `\`catch\` only receives objects thrown with \`throw\`. Dereferencing a null pointer is undefined behavior, and on Linux the operating system ends the process with SIGSEGV, which is a signal, not a C++ exception. The nearest wrong idea comes from Python and Dart, where a null access raises an exception that you can catch.`,
      },
      {
        kind: 'scenario',
        question: 'ASan reports `SEGV on unknown address 0x000000000008`, with frame `#0` in `Report::summary()` and frame `#1` in `Scanner::finish()`. What is your first hypothesis, and what do you do next?',
        answer: `The address is 8, so the likely cause is a null pointer plus a field offset. \`summary()\` was probably called through a null \`Report*\` and read a member 8 bytes into the object. Go to frame \`#1\`, find the pointer that \`finish()\` used to call \`summary()\`, and print it. Then ask why it was null. The nearest wrong move is to start rewriting \`summary()\`. The crash line is there, but the bad value came from the caller.`,
      },
      {
        kind: 'transfer',
        question: 'A crash happens only in the Release build (`-O2`), never in Debug. The stack trace shows `<optimized out>` for most variables. What do you do?',
        answer: `Build with optimization and debug information together (\`-O2 -g\`, or CMake's \`RelWithDebInfo\` configuration) so you keep line numbers, and run the tests under ASan and UBSan. A crash that appears only with optimization is often undefined behavior that the optimizer turned into a different result. The nearest wrong answers are to ship with \`-O0\` or to blame the compiler. Both hide the bug instead of finding it.`,
      },
    ],
    sources: [
      { title: 'GDB documentation', url: 'https://sourceware.org/gdb/documentation/' },
      { title: 'Microsoft Learn: Use breakpoints in the Visual Studio debugger', url: 'https://learn.microsoft.com/en-us/visualstudio/debugger/using-breakpoints' },
      { title: 'Clang: AddressSanitizer', url: 'https://clang.llvm.org/docs/AddressSanitizer.html' },
    ],
  },

  'memory-lifetime': {
    minutes: 30,
    problem: `An agent adds a helper to the SDK's C-style interface. It builds an engine label in a \`std::string\` and returns \`label.c_str()\`, a pointer to the label's characters. Every test passes on the agent's machine. A customer's app later prints garbage labels, and sometimes crashes. In Dart or Python this cannot happen, because the string would stay alive while anything referred to it. In C++ the string was destroyed when the helper returned, and the pointer kept pointing at its old memory.`,
    sections: [
      {
        title: 'The stack: objects that die at the closing brace',
        body: `When a function is called, it gets a **stack frame**, the block of memory a function call uses for its local variables. The frame is pushed when the call starts and popped when the function returns, and the next call reuses that memory. The step-through diagram after these sections shows frames being pushed and popped.

A **scope** is the region between a \`{\` and its matching \`}\`. An object's **lifetime** is the time during which it exists and may be used. A local variable's lifetime starts when its **constructor** finishes (the special member function, named after the class, that sets up a new object) and ends at the closing brace of its scope, where its **destructor** (\`~Tracer()\` below) runs. Locals are destroyed in the reverse order of their creation.

In the code below, \`const char*\` is a pointer to the first character of C-style text, and \`: name(n)\` sets the member \`name\` before the constructor body runs.

\`\`\`cpp
#include <iostream>

struct Tracer {
    const char* name;
    Tracer(const char* n) : name(n) { std::cout << "make " << name << '\\n'; }
    ~Tracer() { std::cout << "destroy " << name << '\\n'; }
};

void f() {
    Tracer a("a");
    {
        Tracer b("b");
    }                                  // b is destroyed here
    Tracer* h = new Tracer("heap");
    delete h;                          // a heap object dies only when you delete it
}                                      // a is destroyed here

int main() { f(); }
\`\`\`

Output:

\`\`\`text
make a
make b
destroy b
make heap
destroy heap
destroy a
\`\`\`

In Dart and Python, every object lives in memory managed by a **garbage collector**, which frees an object only after nothing refers to it any more. A local name only holds a reference. In C++, a local object lives inside the stack frame itself, and it dies on schedule even if a pointer to it still exists somewhere.`,
      },
      {
        title: 'The heap, and who destroys what',
        body: `The **heap** (the C++ standard calls it the free store) is memory you request while the program runs. \`new\` allocates memory and constructs an object in it. \`delete\` runs the destructor and frees the memory. A heap object ignores scopes and lives until something deletes it. Standard containers such as \`std::vector\` and \`std::string\` keep their contents on the heap and delete them in their own destructors.

| Kind | Example | Created | Destroyed |
|---|---|---|---|
| Automatic (stack) | \`int n = 0;\` in a function | When the line runs | At the closing \`}\` of its scope |
| Dynamic (heap) | \`new Engine\` | When \`new\` runs | When \`delete\` runs, or when the object that owns it is destroyed |
| Static | A global, or a \`static\` local | Before \`main\`, or on first use for a \`static\` local | After \`main\` returns |

A common pattern mixes the first two rows. The pointer \`h\` above lives on the stack, and the object it points to lives on the heap. When \`h\` goes out of scope, only the pointer disappears. If nobody called \`delete\`, the heap object is **leaked**, which means it stays allocated, with nothing pointing to it, until the process ends. The RAII lesson shows how to make that impossible.`,
      },
      {
        title: 'Dangling pointers and references',
        body: `A **dangling** pointer or reference refers to an object whose lifetime has ended. Using it is undefined behavior. It may crash, may print garbage, or may appear to work. "Appear to work" is common, because destroying an object does not wipe its memory. The old bytes stay there until something reuses them.

The simplest case returns the address of a local, and the compiler warns about it:

\`\`\`cpp
int* make_counter() {
    int count = 0;
    return &count;   // count dies when make_counter returns
}
\`\`\`

\`\`\`text
warning: address of local variable 'count' returned [-Wreturn-local-addr]
\`\`\`

GCC prints this warning even without \`-Wall\`. In a GCC 13 build, the function then returned a null pointer instead of the old address, so the first use crashed. Another compiler may return the stale address and seem to work.

The case from the opening problem gets no warning. \`std::strlen\` counts the characters of C-style text up to the zero byte that ends it:

\`\`\`cpp
#include <cstring>
#include <iostream>
#include <string>

const char* engine_label(int id) {
    std::string label = "engine-definitions-v" + std::to_string(id);
    return label.c_str();   // the buffer belongs to label, which dies at the closing brace
}

int main() {
    const char* name = engine_label(7);
    std::cout << std::strlen(name) << '\\n';
}
\`\`\`

\`c_str()\` returns a pointer into the string's own buffer. When \`engine_label\` returns, the destructor of \`label\` frees that buffer. In one plain run this printed \`5\`, although the label has 21 characters. Under ASan it stops with a clear report:

\`\`\`text
ERROR: AddressSanitizer: heap-use-after-free on address 0x503000000040 ...
    #0 ... in strlen
    #1 ... in main cstr.cpp:12
freed by thread T0 here:
    ...
    #7 ... in engine_label(int) cstr.cpp:8
    #8 ... in main cstr.cpp:11
previously allocated by thread T0 here:
    ...
\`\`\`

The three parts tell the whole story. The bad read happens in \`strlen\`, called from \`main\` at line 12. The free happened at line 8, the closing brace of \`engine_label\`. The memory was allocated inside \`engine_label\`. The buffer was on the heap because this text is longer than the small buffer a \`std::string\` keeps inside itself, which holds about 15 to 22 characters depending on the library. A shorter label would live inside the \`std::string\` object on the stack, and ASan would report \`stack-use-after-return\` instead, when that check is on.

The fix is to return an object that owns its data. \`std::string engine_label(int id)\` returns the string itself. The compiler usually builds it directly in the caller or moves it there, so this is cheap.`,
      },
    ],
    example: {
      title: 'Fix the label helper',
      steps: [
        `Input: \`engine_label(7)\` returns \`label.c_str()\`, and a test checks \`std::strlen(engine_label(7)) == 21\`. In a plain build the result depends on what reused the freed memory. One run printed 5. On another machine it could print 21, and the test would pass.`,
        `Run the same test built with \`-fsanitize=address\`. ASan reports \`heap-use-after-free\` and gives three locations: the read in \`main\`, the free at the closing brace of \`engine_label\` (line 8), and the allocation inside \`engine_label\`. Decision: the pointer outlives its owner, so the function must return the owner instead of a pointer into it.`,
        `Change the return type to \`std::string\`, and the call site to \`std::string name = engine_label(7);\`. The caller's \`name\` owns its own characters. ASan is silent, and the length is 21 on every run.`,
        `Close alternative: keep \`const char*\` and make the local \`static std::string label;\`. The pointer stays valid, because a \`static\` local lives until the program exits. But every call overwrites the same string, so a second call changes the text the first caller is still holding, and two threads calling at once race on it. A thread-safe SDK cannot accept that.`,
      ],
      result: `Returning \`std::string\` gives the caller its own object, so no pointer outlives its owner. The test is now stable, and ASan confirms there is no use-after-free. If the interface must stay C-compatible, the usual pattern is for the caller to pass in a buffer and its size, and for the function to copy the text into it.`,
    },
    agentMistake: `Agents like \`std::string_view\` for speed. A **string_view** is a non-owning view of characters that belong to someone else. It holds only a pointer and a length. Returning one that points into a local is the same bug as \`c_str()\`:

\`\`\`cpp
#include <string>
#include <string_view>

struct Engine { std::string vendor; std::string product; };

std::string_view display_name(const Engine& e) {
    std::string name = e.vendor + "/" + e.product;   // a local string
    return name;                                      // a view of the local's characters
}
\`\`\`

It compiles, and many compilers do not warn. A review rule catches it. For every function that returns a pointer, a reference, a \`string_view\`, a \`std::span\` (a view of an array) or an iterator, ask who owns the thing it points to, and whether that owner outlives the caller's use. A local variable never does. The fix here is to return \`std::string\`.`,
    verify: `Build the test with ASan, in WSL or Compiler Explorer:

\`\`\`bash
g++ -std=c++20 -g -O1 -fsanitize=address -fno-omit-frame-pointer label_test.cpp -o label_test
./label_test
\`\`\`

- A pointer into freed heap memory gives \`heap-use-after-free\` with three stack traces: the bad access, where the memory was freed, and where it was allocated.
- A pointer into a finished stack frame gives \`stack-use-after-return\`. Recent Linux toolchains check this by default (g++ 13 on Ubuntu 24.04 did). If your version does not report it, run \`ASAN_OPTIONS=detect_stack_use_after_return=1 ./label_test\`.
- Read compiler warnings. GCC flags the simple \`return &local;\` case at compile time, and \`-Wall\` adds many more useful warnings.`,
    misconception: {
      claim: 'A pointer keeps its object alive, the way a reference does in Dart or Python.',
      correction: `Raw pointers, references, \`c_str()\` results and \`string_view\`s do not own anything. The object dies by its own rule: at the end of its scope if it is a local, or at \`delete\` if it is on the heap. After that, every pointer to it dangles. Only owning types, such as \`std::string\`, \`std::vector\` and the smart pointers in the RAII lesson, decide when memory is freed.`,
    },
    recap: [
      'A local lives in its function\'s stack frame and is destroyed at its closing brace, in reverse order of creation. A heap object lives until something deletes it.',
      'A pointer, reference, `c_str()` or `string_view` does not keep anything alive. Returning one that points into a local creates a dangling pointer.',
      'Return owning values such as `std::string`, and run tests under ASan to catch use-after-free and use-after-return.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'In `void f() { Tracer a("a"); Tracer b("b"); }`, in what order are `a` and `b` destroyed?',
        answer: `\`b\` first, then \`a\`. Locals are destroyed at the closing brace in the reverse order of creation, so later objects, which may depend on earlier ones, go first. The nearest wrong answer is creation order. Another wrong idea, from Dart and Python, is "whenever the garbage collector runs". C++ has no garbage collector, and the moment is fixed.`,
      },
      {
        kind: 'scenario',
        question: 'An agent writes `const std::vector<int>& load_ids() { std::vector<int> ids = read_ids(); return ids; }` "to avoid a copy". It compiles with one warning, and the agent says the tests passed on its machine. Do you approve it?',
        answer: `No. It returns a reference to \`ids\`, which is destroyed when \`load_ids\` returns, so every caller gets a dangling reference. GCC warns "reference to local variable 'ids' returned". What happens at run time depends on the build. In a GCC 13 build the function returned address 0 instead, and the first use crashed. Another build may read the old bytes, which are still there, and pass by luck. Return \`std::vector<int>\` by value. That does not copy the elements, because the compiler either builds the result directly in the caller or moves it. The nearest wrong fix is \`static std::vector<int> ids\`, which makes every caller share one vector.`,
      },
      {
        kind: 'transfer',
        question: 'An SDK function starts a background task, passes it `&cfg`, a pointer to its local `Config cfg`, and returns immediately. Later the task reads the config. What can go wrong, and how do you fix it?',
        answer: `\`cfg\` lives in the stack frame of the function that started the task. That frame is popped when the function returns, so the task later reads through a dangling pointer, and the memory may already belong to another call. Give the task its own copy of the \`Config\`, passed by value, so the task owns what it reads. The nearest wrong conclusion is "it works in my tests", which usually means the task happened to run before the function returned.`,
      },
    ],
    sources: [
      { title: 'cppreference: Object lifetime', url: 'https://en.cppreference.com/w/cpp/language/lifetime' },
      { title: 'cppreference: Storage duration', url: 'https://en.cppreference.com/w/cpp/language/storage_duration' },
      { title: 'Clang: AddressSanitizer', url: 'https://clang.llvm.org/docs/AddressSanitizer.html' },
    ],
  },

  'memory-references': {
    minutes: 30,
    problem: `An agent's change to a signature-matching loop makes a scan of 100,000 files noticeably slower. The diff looks harmless. A parameter changed from \`const Rule&\` to \`Rule\`, and a loop from \`const auto&\` to \`auto\`. In Dart or Python that change costs nothing, because passing an object passes a reference. In C++ it copies every rule, with all its strings and arrays, on every call. Choosing how to pass and return values is one of the most common C++ review comments.`,
    sections: [
      {
        title: 'Pointers and references',
        body: `Both let you refer to an object without copying it. Neither one owns the object.

- A **pointer** (\`T*\`) is a variable that holds an address. It can be \`nullptr\`, and it can be changed to point somewhere else. You reach the object with \`*p\` or \`p->member\`, and \`&x\` gives you the address of \`x\`.
- A **reference** (\`T&\`) is another name for an existing object. It must be attached when it is declared, it cannot be null in a correct program, and it cannot be re-attached. Assigning to a reference assigns to the object it names.

\`\`\`cpp
#include <iostream>

int main() {
    int a = 1, b = 2;

    int* p = &a;     // p holds the address of a
    *p = 10;         // a is now 10
    p = &b;          // p now points to b
    *p = 20;         // b is now 20

    int& r = a;      // r is another name for a
    r = b;           // copies b's value into a; r still names a
    std::cout << a << ' ' << b << '\\n';   // 20 20
}
\`\`\`

Use a reference when there is always an object. Use a pointer when "no object" is a valid answer, and check it for \`nullptr\` before using it.`,
      },
      {
        title: '`const`: a promise the compiler enforces',
        body: `\`const\` marks something as read-only, and the compiler rejects code that breaks the promise.

- \`const T&\` is a read-only reference. The function can look at the caller's object but cannot change it. It can also bind to a **temporary**, an unnamed object that lives until the end of the statement, such as the result of \`std::string("x")\`.
- A **const member function** has \`const\` after its parameter list, as in \`std::size_t size() const\`. It promises not to change the object's members. Through a \`const T&\`, you can only call const member functions.

\`\`\`cpp
#include <iostream>
#include <string>

class Engine {
public:
    const std::string& name() { return name_; }   // missing const
private:
    std::string name_ = "av-one";
};

void log_engine(const Engine& e) {
    std::cout << e.name() << '\\n';   // error: name() might change e
}
\`\`\`

GCC rejects the call:

\`\`\`text
error: passing 'const Engine' as 'this' argument discards qualifiers [-fpermissive]
\`\`\`

Here \`this\` is the hidden pointer to the object a member function is called on. The fix is one word on the getter: \`const std::string& name() const { return name_; }\`. This getter returns a reference to a member. That is cheap, and safe as long as the caller does not keep the reference after the \`Engine\` is destroyed.`,
      },
      {
        title: 'How to pass, and how to see the cost',
        body: `| You want to | Write | Example |
|---|---|---|
| Read a small, cheap-to-copy value | By value, \`T\` | \`int\`, \`double\`, \`bool\`, a pointer, \`std::string_view\` |
| Read a large object | \`const T&\` | \`const std::string&\`, \`const std::vector<Rule>&\` |
| Change the caller's object | \`T&\` | \`void normalize(std::string& path)\` |
| Accept "maybe no object" | \`T*\`, checked for null | \`void scan(const Options* opts)\` |
| Keep or consume the argument | By value, then \`std::move\` it into place, or \`T&&\` | \`void set_name(std::string n) { name_ = std::move(n); }\` |

The C++ Core Guidelines describe "cheap to copy" as about two or three machine words (a word is 8 bytes on a 64-bit CPU), such as a few pointers or numbers. The last row uses an **rvalue reference** (\`T&&\`), which binds to temporaries and to objects marked with \`std::move\`, so the function may take over their contents. The copy and move lesson explains them.

The same choice applies to range-for loops. \`for (auto r : rules)\` copies each element. \`for (const auto& r : rules)\` reads each element in place. \`for (auto& r : rules)\` lets you change it.

To see copies instead of guessing, count them. The **copy constructor** is the function that runs when an object is copied, so a test type can increment a counter there. \`static inline int copies\` is one counter shared by all \`Rule\` objects, and \`std::string::npos\` is what \`find\` returns when it finds nothing.

\`\`\`cpp
#include <cassert>
#include <iostream>
#include <string>
#include <vector>

struct Rule {
    std::string pattern;
    static inline int copies = 0;
    Rule(const std::string& p) : pattern(p) {}
    Rule(const Rule& other) : pattern(other.pattern) { ++copies; }
};

bool matches_by_value(Rule rule, const std::string& file) {
    return file.find(rule.pattern) != std::string::npos;
}
bool matches(const Rule& rule, const std::string& file) {
    return file.find(rule.pattern) != std::string::npos;
}

int main() {
    std::vector<Rule> rules = {Rule("eicar"), Rule("mimikatz"), Rule("ransom")};

    Rule::copies = 0;
    for (auto rule : rules) matches_by_value(rule, "a.exe");
    std::cout << "slow: " << Rule::copies << " copies\\n";   // slow: 6 copies

    Rule::copies = 0;
    for (const auto& rule : rules) matches(rule, "a.exe");
    std::cout << "fast: " << Rule::copies << " copies\\n";   // fast: 0 copies
    assert(Rule::copies == 0);
}
\`\`\`

The slow version makes two copies per rule, one for the loop variable and one for the parameter.`,
      },
    ],
    example: {
      title: 'Review the slow scanner diff',
      steps: [
        `Input: the diff changes \`bool matches(const Rule& rule, const File& file)\` to take \`Rule rule\`, and the loop from \`for (const auto& rule : rules)\` to \`for (auto rule : rules)\`. Each \`Rule\` holds a \`std::string\` pattern and a \`std::vector\` of bytes. A scan checks 10,000 rules against each of 100,000 files.`,
        `Count the cost: two copies per rule per file is 2 × 10,000 × 100,000, or 2 billion copies. Copying a long string or a non-empty vector allocates heap memory and copies bytes. Decision: request changes, and restore \`const Rule&\` and \`const auto&\`. Both places only read, so \`const\` is correct.`,
        `Prove it: the copy-counting test above reports 6 copies for 3 rules with the agent's version and 0 with yours. Keep it in the test suite with its \`assert\`, so a later change cannot bring the copies back unnoticed. For the time cost, measure the scan before and after with a benchmark instead of guessing.`,
        `Close alternative: \`Rule&\` without \`const\` also avoids the copies. But it allows \`matches\` to change the caller's rules, and it does not compile when the caller only has a \`const\` vector of rules. \`const Rule&\` is the form that says "read only".`,
      ],
      result: `The review restores zero copies per call, and a test now guards it. You can explain the decision with the table: a large object that is only read is passed as \`const T&\`.`,
    },
    agentMistake: `The missing \`const\` from the section above, followed by the agent's "fix":

\`\`\`cpp
// The compiler said log_engine cannot call name() on a const Engine.
// The agent removed const from the parameter instead of adding it to the getter:
void log_engine(Engine& e) {
    std::cout << e.name() << '\\n';
}
\`\`\`

It compiles, but now every caller of \`log_engine\` must pass a non-const \`Engine\`. The next caller that holds a \`const Engine&\` fails to compile, and the agent removes \`const\` there too. The damage spreads outward from one missing word.

How to catch it in review:

- When a diff removes \`const\` from a parameter to make code compile, look for a getter that is missing \`const\`.
- Flag \`for (auto x : container)\` and by-value parameters for types that hold strings or vectors.
- **clang-tidy**, a tool that checks C++ source for known mistakes, can flag all of these with \`performance-for-range-copy\`, \`performance-unnecessary-value-param\` and \`readability-make-member-function-const\`.`,
    verify: `- Count copies with a test type, as in the section above, and \`assert\` the expected number.
- Run clang-tidy with the three checks. The \`--\` separates clang-tidy's options from the compiler flags:

\`\`\`bash
clang-tidy scanner.cpp \\
  --checks='-*,performance-for-range-copy,performance-unnecessary-value-param,readability-make-member-function-const' \\
  -- -std=c++20
\`\`\`

- Measure the time before and after with a benchmark, instead of guessing whether a copy matters.`,
    misconception: {
      claim: 'Passing by `const&` is always the fastest choice.',
      correction: `For small types such as \`int\`, \`double\`, pointers and \`std::string_view\`, passing by value is as cheap or cheaper, because the value fits in a register (the CPU's fastest storage) and the function does not have to follow an address. When a function keeps its argument, such as a setter that stores a string, taking it by value and moving it into place can save a copy for callers who pass temporaries. \`const T&\` is the default for large objects that are only read.`,
    },
    recap: [
      'A pointer holds an address, can be null and can be re-pointed. A reference is another name for one object and cannot be re-attached. Neither owns the object.',
      'Pass small values by value, large read-only objects by `const&`, objects you change by `&`, optional objects by `*`, and arguments you keep by value plus `std::move`.',
      'Getters should be `const`. A diff that removes `const` from a parameter to make code compile usually fixes the wrong place.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'What does `for (auto rule : rules)` do that `for (const auto& rule : rules)` does not?',
        answer: `It copies each element into a new \`rule\` object on every pass, which runs the copy constructor and, for strings and vectors, usually allocates memory. \`const auto&\` reads each element in place with no copy and forbids changes. The nearest wrong belief is that \`auto\` keeps the reference. It does not. Plain \`auto\` always makes a new object.`,
      },
      {
        kind: 'scenario',
        question: '`void set_tags(std::vector<std::string> tags) { tags_ = std::move(tags); }` stores the tags in a member. An agent changes it to take `const std::vector<std::string>& tags` and write `tags_ = tags;` "to avoid a copy". Is that better?',
        answer: `Not in general. The function stores the tags, so one copy into \`tags_\` has to happen somewhere. With the original by-value version, a caller passing a temporary pays only a cheap move, and a caller passing a named vector pays one copy. With \`const&\`, every caller pays a full copy inside \`tags_ = tags\`, including the ones that passed temporaries. The nearest wrong belief is "const& always avoids copies". It avoids the copy at the call, but here the copy just moves into the function body.`,
      },
      {
        kind: 'transfer',
        question: 'You port the Python function `def total(sizes: list[int]) -> int` to C++. The function only reads `sizes`. Which parameter type do you choose, and why not the two other obvious ones?',
        answer: `\`int total(const std::vector<int>& sizes)\`. A vector can be large and the function only reads it, so \`const&\` avoids a copy and promises not to change it. By value, \`std::vector<int> sizes\` would copy every element on each call. \`std::vector<int>& sizes\` would suggest the function changes the caller's vector, and it would refuse temporaries and \`const\` vectors.`,
      },
    ],
    sources: [
      { title: 'C++ Core Guidelines F.16: pass cheap types by value, others by reference to const', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rf-in' },
      { title: 'cppreference: Reference declaration', url: 'https://en.cppreference.com/w/cpp/language/reference' },
      { title: 'clang-tidy: performance-unnecessary-value-param', url: 'https://clang.llvm.org/extra/clang-tidy/checks/performance/unnecessary-value-param.html' },
    ],
  },

  'memory-raii': {
    minutes: 35,
    problem: `A scan function allocates a 1 MiB read buffer with \`new\`, opens a file, and frees the buffer with \`delete\` at the end. An agent adds an early \`return false;\` for empty files. Now every empty file leaks 1 MiB, and a security service that runs for weeks slowly grows until someone notices. Python has \`with\` and Dart has \`try\`/\`finally\` for this kind of cleanup. C++ handles it by tying cleanup to object lifetime, with no special syntax where the object is used.`,
    sections: [
      {
        title: 'RAII: cleanup lives in the destructor',
        body: `**RAII** stands for Resource Acquisition Is Initialization. A **resource** is anything you must give back, such as heap memory, an open file, a lock or a network socket. The idea is that an object acquires the resource in its constructor and releases it in its destructor. Destructors run automatically whenever the object goes out of scope, whether by reaching the closing brace, by an early \`return\`, or by an exception passing through. So the release cannot be forgotten.

The leaking version, with manual cleanup on every path (\`1 << 20\` is 2 to the power 20, which is 1 MiB):

\`\`\`cpp
#include <cstdio>

bool scan_file(const char* path) {
    unsigned char* buf = new unsigned char[1 << 20];      // 1 MiB on the heap
    std::FILE* f = std::fopen(path, "rb");
    if (!f) return false;                                 // leaks buf
    std::size_t n = std::fread(buf, 1, 1 << 20, f);
    if (n == 0) { std::fclose(f); return false; }         // leaks buf (the agent's new line)
    // ... look for signatures in buf ...
    std::fclose(f);
    delete[] buf;
    return true;
}
\`\`\`

The RAII version, where each resource is held by an object that cleans up after itself:

\`\`\`cpp
#include <fstream>
#include <string>
#include <vector>

bool scan_file(const std::string& path) {
    std::vector<char> buf(1 << 20);              // freed by the vector's destructor
    std::ifstream in(path, std::ios::binary);    // closed by the ifstream's destructor
    if (!in) return false;
    in.read(buf.data(), buf.size());
    if (in.gcount() == 0) return false;          // early return: nothing leaks
    // ... look for signatures in buf ...
    return true;
}
\`\`\`

\`std::ifstream\` is the standard file input stream. Compared with Python's \`with open(path) as f:\`, the difference is that the cleanup belongs to the type, so every user of \`std::ifstream\` gets it without writing anything.`,
      },
      {
        title: '`std::unique_ptr`: exactly one owner',
        body: `A **smart pointer** is an object that holds a pointer and deletes what it points to in its own destructor. It is RAII for heap objects.

\`std::unique_ptr<T>\` has exactly one owner. You create one with \`std::make_unique<T>(...)\`. It cannot be copied, because two owners would delete the object twice. It can be **moved** with \`std::move\`, which hands ownership to another \`unique_ptr\` and leaves the source empty (null). With the default deleter it is usually the same size as a raw pointer and costs nothing extra at run time.

\`\`\`cpp
#include <cassert>
#include <memory>
#include <string>

struct Engine {
    std::string name;
    Engine(const char* n) : name(n) {}
};

int main() {
    auto a = std::make_unique<Engine>("av-one");
    // auto b = a;            // does not compile: a unique_ptr cannot be copied
    auto b = std::move(a);    // ownership moves to b
    assert(a == nullptr);     // a moved-from unique_ptr is guaranteed to be empty
    assert(b->name == "av-one");
}                             // b is destroyed here, and it deletes the Engine
\`\`\`

Use \`unique_ptr\` as the default whenever one place owns a heap object, for example a class member \`std::unique_ptr<Parser> parser_;\`. It can also own things that are not C++ objects, such as a handle from a C library. You give it a **deleter**, a small type whose \`operator()\` (the function that runs when an object is called like a function) releases the handle:

\`\`\`cpp
#include <cstdio>
#include <memory>

struct FileCloser {
    void operator()(std::FILE* f) const { std::fclose(f); }
};
using FilePtr = std::unique_ptr<std::FILE, FileCloser>;   // a short name for this type

int main() {
    FilePtr f(std::fopen("rules.bin", "rb"));   // fclose runs automatically, on every path
    if (!f) return 1;                             // a unique_ptr never calls its deleter on null
}
\`\`\``,
      },
      {
        title: '`shared_ptr` counts owners, `weak_ptr` only watches',
        body: `\`std::shared_ptr<T>\` allows several owners. It keeps a **reference count**, the number of \`shared_ptr\`s that currently own the object, in a separate block of memory called the **control block**. Copying a \`shared_ptr\` adds one. Destroying or resetting one subtracts one. When the count reaches zero, the object is deleted. CPython uses reference counting too, but CPython also runs a cycle collector, and C++ has none.

\`\`\`cpp
#include <iostream>
#include <memory>
#include <string>

struct Engine {
    std::string name;
    Engine(const char* n) : name(n) {}
    ~Engine() { std::cout << "Engine destroyed\\n"; }
};

int main() {
    auto a = std::make_shared<Engine>("av-one");
    std::cout << a.use_count() << '\\n';       // 1
    {
        auto b = a;                            // copy: two owners
        std::cout << a.use_count() << '\\n';   // 2
    }                                          // b destroyed: back to 1
    std::cout << a.use_count() << '\\n';       // 1
    a.reset();                                 // 0: "Engine destroyed" prints here
}
\`\`\`

The count updates are **atomic**, which means they stay correct when several threads copy the same \`shared_ptr\`, and they cost more than copying a raw pointer. Ownership also becomes harder to follow. Prefer \`unique_ptr\` unless several owners are truly needed.

Reference counting has one blind spot. If A owns B and B owns A, neither count can reach zero. Here a parent and its child each hold a \`shared_ptr\` to the other:

\`\`\`cpp
#include <iostream>
#include <memory>
#include <string>

struct Node {
    std::string name;
    std::shared_ptr<Node> child;
    std::shared_ptr<Node> parent;   // owning back-pointer: creates a cycle
    ~Node() { std::cout << "free " << name << '\\n'; }
};

int main() {
    auto root = std::make_shared<Node>();
    root->name = "root";
    auto leaf = std::make_shared<Node>();
    leaf->name = "leaf";
    root->child = leaf;
    leaf->parent = root;
}   // the locals die, each count drops from 2 to 1, and nothing is freed
\`\`\`

No "free" line ever prints. Built in WSL with \`-fsanitize=address\`, LeakSanitizer reports at exit:

\`\`\`text
ERROR: LeakSanitizer: detected memory leaks
Indirect leak of 80 byte(s) in 1 object(s) allocated from:
    ...
Indirect leak of 80 byte(s) in 1 object(s) allocated from:
    ...
SUMMARY: AddressSanitizer: 160 byte(s) leaked in 2 allocation(s).
\`\`\`

"Indirect" means each leaked block is pointed to by another leaked block. With GCC's library, each 80-byte block is one \`make_shared\` allocation, which holds the control block and the \`Node\` together.

\`std::weak_ptr<T>\` breaks the cycle. It refers to an object owned by \`shared_ptr\`s without adding to the count. To use the object, you call \`lock()\`, which returns a \`shared_ptr\` if the object still exists and an empty one if it is gone. Change the back-pointer to \`std::weak_ptr<Node> parent;\`, and the same program prints \`free root\` and then \`free leaf\`, and LeakSanitizer is silent. The step-through diagram after these sections shows the counts changing.`,
      },
    ],
    example: {
      title: 'Fix a parent and child leak in a scan tree',
      steps: [
        `Input: a scan tree where an archive node owns its children through \`std::shared_ptr<Node> child\`, and each child points back with \`std::shared_ptr<Node> parent\` so it can report its full path. A test builds a root and a leaf, lets them go out of scope, and counts destructor calls. Expected 2, observed 0, and LeakSanitizer reports two indirect leaks of 80 bytes.`,
        `Reason: each node has two owners. \`root\` is owned by the local \`root\` and by \`leaf->parent\`. \`leaf\` is owned by the local \`leaf\` and by \`root->child\`. When the locals die, each count drops to 1, and nothing else will ever drop it to 0.`,
        `Decision: ask who should own whom. A parent should keep its children alive, and a child only needs to look up its parent. So \`child\` stays a \`shared_ptr\`, and \`parent\` becomes a \`std::weak_ptr<Node>\`. The test now counts 2 destructor calls, the program prints \`free root\` then \`free leaf\`, and LeakSanitizer is silent.`,
        `Close alternative: a raw pointer, \`Node* parent\`. It also breaks the cycle, and it is common when a child can never outlive its parent. But if a report keeps a leaf alive after the tree is gone, the raw pointer dangles, while \`weak_ptr::lock()\` returns empty and the code can check. Calling \`reset()\` on the members by hand at the end also works, until an early return or an exception skips it.`,
      ],
      result: `With \`weak_ptr\` for the back-pointer, ownership flows one way, from parent to child, and both nodes are freed when the last outside owner goes away. The destructor-count test and LeakSanitizer both confirm it.`,
    },
    agentMistake: `Two common agent mistakes. The first is raw \`new\` and \`delete\` in new code, which brings back the early-return leak from the opening problem. The second is creating two \`shared_ptr\`s from the same raw pointer:

\`\`\`cpp
#include <memory>
#include <string>

struct Engine { std::string name; };

int main() {
    Engine* raw = new Engine{"av-one"};
    std::shared_ptr<Engine> a(raw);
    std::shared_ptr<Engine> b(raw);   // a second, separate control block for the same object
}   // b deletes the Engine, then a deletes it again
\`\`\`

Each \`shared_ptr\` built from a raw pointer gets its own control block with its own count of 1, so both of them delete the object. ASan stops the program. With this \`Engine\` it reports \`heap-use-after-free\`, because the second delete first runs the destructor on memory that is already freed. With a type that has no destructor work, it reports \`attempting double-free\`.

How to catch it in review:

- Any \`new\` outside the constructor of a resource-owning class needs a reason. Prefer \`std::make_unique\` and \`std::make_shared\`.
- \`std::shared_ptr<T>(raw)\`, where \`raw\` came from somewhere else, is suspicious.
- Two types that hold \`shared_ptr\`s to each other form a cycle. Typical pairs are a parent and child, a session and its callback, or an observer and its subject. One side should be a \`weak_ptr\`.`,
    verify: `Count destructor calls in a unit test:

\`\`\`cpp
#include <cassert>
#include <memory>

struct Node {
    static inline int destroyed = 0;   // one counter shared by all Nodes
    std::shared_ptr<Node> child;
    std::weak_ptr<Node> parent;        // change this to shared_ptr and the assert fails
    ~Node() { ++destroyed; }
};

int main() {
    {
        auto root = std::make_shared<Node>();
        auto leaf = std::make_shared<Node>();
        root->child = leaf;
        leaf->parent = root;
    }
    assert(Node::destroyed == 2);
}
\`\`\`

Run it under ASan in WSL, where LeakSanitizer is on by default:

\`\`\`bash
g++ -std=c++20 -g -fsanitize=address tree_test.cpp -o tree_test && ./tree_test; echo "exit $?"
\`\`\`

A clean run prints nothing and exits with 0. With the cycle, the \`assert\` fails. Without the \`assert\`, LeakSanitizer prints \`detected memory leaks\` at exit and the exit status is non-zero, so CI fails either way.`,
    misconception: {
      claim: '`shared_ptr` works like a garbage collector, so using it everywhere makes leaks impossible.',
      correction: `\`shared_ptr\` only counts owners. Two objects that own each other keep each other's counts above zero forever, and C++ has no cycle collector to find them. Using \`shared_ptr\` everywhere also hides who really owns what. Start with \`unique_ptr\`, use \`shared_ptr\` only for real shared ownership, and make back-pointers \`weak_ptr\`.`,
    },
    recap: [
      'RAII puts the release of a resource in a destructor, so every exit path, including early returns and exceptions, cleans up.',
      '`unique_ptr` is the single, move-only owner and the default choice. `shared_ptr` counts owners and pays for atomic updates. `weak_ptr` watches without owning and breaks cycles.',
      'Verify ownership with destructor-count tests and with LeakSanitizer.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'What is `a` after `auto b = std::move(a);` when `a` is a `std::unique_ptr<Engine>`?',
        answer: `\`a\` is empty (null), which the standard guarantees for a moved-from \`unique_ptr\`. The \`Engine\` itself was neither copied nor destroyed. It is now owned by \`b\`. The nearest wrong answers are "the Engine was copied", which cannot happen because a \`unique_ptr\` cannot be copied, and "the Engine was deleted", which happens only when \`b\` is destroyed.`,
      },
      {
        kind: 'scenario',
        question: 'A `ScanSession` holds a `std::shared_ptr<ProgressCallback>`, and the callback holds a `std::shared_ptr<ScanSession>` so it can read the session state. Finished sessions are never freed. What do you change, and how do you prove it?',
        answer: `The two objects own each other, so neither count reaches zero. Make the callback hold a \`std::weak_ptr<ScanSession>\` and call \`lock()\` each time it reports. If \`lock()\` returns empty, the session is gone and the callback does nothing. Prove it with a test that counts \`ScanSession\` destructor calls after a session finishes, and run it under LeakSanitizer. A raw pointer is the nearest alternative, but it dangles if the callback runs after the session is destroyed.`,
      },
      {
        kind: 'transfer',
        question: 'A C library gives you `engine_t* engine_open()` and `void engine_close(engine_t*)`. How do you make it impossible for SDK code to forget `engine_close`?',
        answer: `Wrap the handle in RAII: a \`std::unique_ptr<engine_t, EngineCloser>\` whose deleter calls \`engine_close\`, or a small class whose destructor calls it. Then every return path and every exception closes the engine automatically. The nearest wrong answers are "call \`engine_close\` before every return", which breaks with the next early return someone adds, and using \`shared_ptr\` by default, which works but adds atomic counting when there is only one owner.`,
      },
    ],
    sources: [
      { title: 'cppreference: RAII', url: 'https://en.cppreference.com/w/cpp/language/raii' },
      { title: 'cppreference: std::shared_ptr', url: 'https://en.cppreference.com/w/cpp/memory/shared_ptr' },
      { title: 'cppreference: std::weak_ptr', url: 'https://en.cppreference.com/w/cpp/memory/weak_ptr' },
    ],
  },

  'memory-move': {
    minutes: 35,
    problem: `An agent writes a small \`Buffer\` class that owns a block of bytes allocated with \`new[]\` and frees it in its destructor. It compiles. The first test that copies a \`Buffer\` dies with a double free. The agent never wrote a copy constructor, so the compiler generated one, and that copy duplicated the pointer instead of the bytes. Every class that owns a raw resource has this trap, and reviewers look for it on sight.`,
    sections: [
      {
        title: 'What the compiler writes for you',
        body: `A C++ class has five **special member functions** that control copying, moving and destruction. If you do not write them, the compiler may generate them:

| Function | Signature | Runs when |
|---|---|---|
| Destructor | \`~Buffer()\` | The object dies |
| Copy constructor | \`Buffer(const Buffer&)\` | A new object is made from an existing one, as in \`Buffer b = a;\` |
| Copy assignment | \`Buffer& operator=(const Buffer&)\` | An existing object is overwritten, as in \`b = a;\` |
| Move constructor | \`Buffer(Buffer&&)\` | A new object is made from an expendable one, as in \`Buffer b = std::move(a);\` |
| Move assignment | \`Buffer& operator=(Buffer&&)\` | An existing object takes over an expendable one, as in \`b = std::move(a);\` |

The generated copy copies each member in turn. For a \`std::vector\` member that is a **deep copy**, because the vector's own copy constructor copies the elements. For a raw pointer member it copies only the address, which is a **shallow copy**. Two objects then both believe they own the same buffer, and both destructors free it:

\`\`\`cpp
#include <cstddef>

class Buffer {
public:
    Buffer(std::size_t n) : size_(n), data_(new unsigned char[n]{}) {}
    ~Buffer() { delete[] data_; }
private:
    std::size_t size_;
    unsigned char* data_;
};

int main() {
    Buffer a(16);
    Buffer b = a;   // compiler-generated copy: b.data_ == a.data_
}                   // b's destructor frees the buffer, then a's frees it again
\`\`\`

\`\`\`text
ERROR: AddressSanitizer: attempting double-free on 0x502000000010 in thread T0:
    #0 ... in operator delete[](void*)
    #1 ... in Buffer::~Buffer() dfree.cpp:6
\`\`\`

The step-through diagram after these sections shows the shallow copy, the deep copy and the move side by side.`,
      },
      {
        title: 'Deep copy and move',
        body: `A correct copy is a **deep copy**. It allocates a new buffer and copies the bytes into it.

Copying is wasteful when the source is about to be thrown away, such as a temporary or a local being returned. A **move** takes the source's pointer instead, then sets the source's pointer to null, so the source's destructor frees nothing. A move costs the same for 16 bytes or 16 MB.

The move constructor's parameter type, \`Buffer&&\`, is an **rvalue reference**. It binds to objects that are safe to take from: temporaries, and objects you mark with \`std::move\`. \`std::move(a)\` does not move anything by itself. It is a cast that says "you may take \`a\`'s contents", so the compiler picks the move constructor instead of the copy constructor.

\`\`\`cpp
#include <algorithm>
#include <cassert>
#include <cstddef>
#include <utility>

class Buffer {
public:
    Buffer(std::size_t n) : size_(n), data_(new unsigned char[n]{}) {}
    ~Buffer() { delete[] data_; }

    // Deep copy: allocate a new buffer and copy the bytes into it.
    Buffer(const Buffer& other)
        : size_(other.size_), data_(new unsigned char[other.size_]) {
        std::copy(other.data_, other.data_ + other.size_, data_);
    }

    // Move: take the other buffer's pointer and leave the source empty.
    Buffer(Buffer&& other) noexcept
        : size_(other.size_), data_(other.data_) {
        other.size_ = 0;
        other.data_ = nullptr;   // the source no longer owns anything
    }

    // Copy and move assignment are deleted here to keep the example short.
    Buffer& operator=(const Buffer&) = delete;
    Buffer& operator=(Buffer&&) = delete;

    std::size_t size() const { return size_; }
    const unsigned char* data() const { return data_; }

private:
    std::size_t size_;
    unsigned char* data_;
};

int main() {
    Buffer a(16);
    Buffer b = a;                 // deep copy
    assert(b.data() != a.data());
    Buffer c = std::move(a);      // move
    assert(a.data() == nullptr && a.size() == 0 && c.size() == 16);
}
\`\`\`

\`= delete\` turns an operation into a compile error. \`noexcept\` promises that the function never throws an exception. It matters here, because \`std::vector\` moves its elements while growing only if their move constructor is \`noexcept\` (or the type cannot be copied at all). Otherwise it copies them, so that a failure halfway leaves the old contents intact.

After a move, standard library types leave the source in a **valid but unspecified state**. You may assign it a new value or let it be destroyed, but do not read its value. A moved-from \`std::unique_ptr\` is guaranteed to be empty. A moved-from \`std::string\` is often empty in practice, but nothing promises that. The \`Buffer\` above defines its own moved-from state (empty), which is why its test may check it.`,
      },
      {
        title: 'The rule of zero, three and five',
        body: `- **Rule of three.** If a class needs a custom destructor, copy constructor or copy assignment, it almost certainly needs all three. A custom destructor is the sign that the class owns something by hand.
- **Rule of five.** Since C++11, add the move constructor and move assignment. Declaring a destructor or a copy operation stops the compiler from generating the move operations, so \`std::move\` silently falls back to copying.
- **Rule of zero.** Best of all, hold resources only in members that manage themselves, such as \`std::vector\`, \`std::string\` and \`std::unique_ptr\`, and write none of the five.

\`\`\`cpp
#include <cstddef>
#include <vector>

class Buffer {
public:
    Buffer(std::size_t n) : data_(n) {}
    std::size_t size() const { return data_.size(); }
    unsigned char* data() { return data_.data(); }
private:
    std::vector<unsigned char> data_;   // copies deeply, moves cheaply, frees itself
};
\`\`\`

| The class holds | Write | What you get |
|---|---|---|
| Only members that manage themselves | Nothing (rule of zero) | Correct copy, move and destruction for free |
| A raw owning pointer or handle | All five, or delete the copies | Without them, a shallow copy and a double free |
| Something that must never be duplicated, such as an OS handle | Delete copy and keep move, or hold it in a \`unique_ptr\` | Copies fail at compile time |`,
      },
    ],
    example: {
      title: 'Repair the double-free Buffer',
      steps: [
        `Input: the \`Buffer\` with \`new[]\`, \`delete[]\` and no copy constructor. The test does \`Buffer b = a;\` and lets both go out of scope. Under ASan it stops with \`attempting double-free\` inside \`~Buffer\`.`,
        `Decision: should a \`Buffer\` be copyable? A buffer of file bytes can reasonably be copied, so copies must be deep. You could write all five special members, or let \`std::vector<unsigned char>\` own the bytes. You choose the rule of zero. Replace the raw pointer with the vector and delete the hand-written destructor.`,
        `Re-run under ASan, and it is silent. Then add tests that check behavior, not only the absence of a crash. Copy \`a\` into \`b\`, change a byte through \`b.data()\`, and assert the byte in \`a\` is unchanged, which proves the copy is deep. Move \`a\` into \`c\` and assert \`c.size() == 16\`. Do not assert anything about \`a\` after the move.`,
        `Close alternative: write only the copy constructor. \`Buffer b = a;\` now works, but \`b = a;\` on an existing \`b\` still uses the generated copy assignment. That copies the pointer, leaks \`b\`'s old buffer and sets up a double free. This is why the rule names all three functions.`,
      ],
      result: `The rule-of-zero \`Buffer\` copies deeply, moves cheaply and frees itself, with no special member functions written by hand. ASan is clean, and the tests check real behavior.`,
    },
    agentMistake: `Using an object after moving from it:

\`\`\`cpp
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::string report = "3 threats found in archive.zip, quarantined";
    std::vector<std::string> queue;
    queue.push_back(std::move(report));
    std::cout << "queued " << report.size() << " bytes\\n";   // reads a moved-from string
}
\`\`\`

With GCC's library this printed \`queued 0 bytes\`. Another library is allowed to print something else. The log line is wrong either way.

Two related mistakes:

- \`std::move\` on a \`const\` object silently copies, because a \`const\` object cannot be taken from, and the copy constructor accepts it.
- \`return std::move(local);\` can stop the compiler from building the return value directly in the caller. Plain \`return local;\` already moves, or does better. GCC and Clang warn about this with \`-Wpessimizing-move\`.

How to catch it in review: after any \`std::move(x)\`, the only safe uses of \`x\` are assigning it a new value or letting it be destroyed. clang-tidy's \`bugprone-use-after-move\` check finds most cases.`,
    verify: `- ASan finds the shallow-copy bug. It reports \`attempting double-free\`, or \`heap-use-after-free\` if a destructor reads the freed memory first:

\`\`\`bash
g++ -std=c++20 -g -fsanitize=address buffer_test.cpp -o buffer_test && ./buffer_test
\`\`\`

- Behavior tests: after a copy, changing the copy must not change the original. After a move, the destination must hold the data.
- clang-tidy for use-after-move:

\`\`\`bash
clang-tidy buffer.cpp --checks='-*,bugprone-use-after-move' -- -std=c++20
\`\`\`

- Compile with \`-Wall\` to get \`-Wpessimizing-move\` warnings.`,
    misconception: {
      claim: '`std::move(x)` moves `x`, so after that line `x` is empty.',
      correction: `\`std::move\` is only a cast. It marks \`x\` as safe to take from, and the actual work happens in a move constructor or move assignment, if the type has one and the code calls one. If nothing takes from \`x\`, nothing happens to it. If \`x\` is \`const\`, or its type has no move operations, a copy is made instead. When a move does happen, standard types leave the source valid but unspecified, which is not the same as empty.`,
    },
    recap: [
      'The generated copy copies each member. For a raw owning pointer that is a shallow copy, and it ends in a double free.',
      'A move takes over the source\'s resources and leaves the source valid but unspecified. `std::move` itself is only a cast.',
      'Prefer the rule of zero. If a class must own a raw resource, write all five special members or delete the copies.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'A class declares only a destructor, which frees a raw pointer member. What do `Buffer b = a;` and `Buffer c = std::move(a);` do?',
        answer: `Both make shallow copies. The compiler still generates the copy constructor, which copies the pointer. It does not generate a move constructor, because a destructor is declared, so \`std::move(a)\` falls back to the copy constructor. Three objects now share one buffer, and the destructors free it more than once. The nearest wrong answer is "the generated move constructor nulls the source". Even when a move constructor is generated, it moves a raw pointer by copying it and leaves the source unchanged.`,
      },
      {
        kind: 'scenario',
        question: 'An SDK class wraps an operating-system handle: `class EngineHandle { void* h_; public: ~EngineHandle() { close_engine(h_); } };`. What should copying and moving do?',
        answer: `Copying should be deleted. Two objects with the same handle would close it twice, and copying the pointer value cannot create a second real handle. Moving should be allowed. The move constructor takes \`h_\` and sets the source's \`h_\` to \`nullptr\`, and the destructor skips \`close_engine\` when \`h_\` is null. Holding the handle in a \`std::unique_ptr\` with a custom deleter gives you exactly that under the rule of zero. The nearest wrong answer is a deep copy, which has no meaning for a handle unless the API offers a call that opens a second one.`,
      },
      {
        kind: 'transfer',
        question: 'A Dart developer asks why C++ needs move semantics when Dart does not. Answer in two sentences.',
        answer: `In Dart a variable holds a reference, so passing, returning or storing an object never copies it. In C++ objects are values, so without moves, returning or storing a large object would copy its whole buffer, and a move lets the new object take over the buffer by copying one pointer instead. The nearest wrong answer is "moves save memory". Moves save copying work, and the memory in use afterwards is the same.`,
      },
    ],
    sources: [
      { title: 'cppreference: The rule of three/five/zero', url: 'https://en.cppreference.com/w/cpp/language/rule_of_three' },
      { title: 'cppreference: Move constructors', url: 'https://en.cppreference.com/w/cpp/language/move_constructor' },
      { title: 'clang-tidy: bugprone-use-after-move', url: 'https://clang.llvm.org/extra/clang-tidy/checks/bugprone/use-after-move.html' },
    ],
  },

  'memory-ub': {
    minutes: 35,
    problem: `An SDK that runs on customer machines must handle untrusted input safely. An agent submits a parser for a file header, and its tests pass on every machine you try. Given a truncated 6-byte file, it reads 2 bytes past the end of the buffer. Nothing crashes, because the memory after the buffer happens to be readable. C++ calls this undefined behavior, and the reliable way to see it is to build the tests with sanitizers.`,
    sections: [
      {
        title: 'What undefined behavior means',
        body: `The C++ standard lists operations whose result it does not define. For these it places no requirements at all on what happens. This is **undefined behavior** (UB). The program may crash, may print garbage, or may appear to work, and the outcome can change with the compiler, the optimization level or an unrelated edit.

Python and Dart define these cases. Python raises \`IndexError\`, and its integers never overflow. Dart throws \`RangeError\`, and its native integers wrap around at 64 bits. C++ chose speed instead, so it adds no checks by default.

The compiler is allowed to assume UB never happens, and the optimizer uses that assumption. Signed integer overflow is UB, so in this function the compiler may assume \`x + 1\` never wraps:

\`\`\`cpp
bool will_overflow(int x) { return x + 1 < x; }   // meant to detect overflow
\`\`\`

With \`g++ -O2\`, the whole body compiles to "return false" (\`xorl %eax, %eax\` in the assembly), because for a number that cannot wrap, \`x + 1 < x\` is never true. The check disappears. A correct version compares before adding: \`return x == std::numeric_limits<int>::max();\`, using \`<limits>\`.

**Unsigned** integers are different. Their arithmetic is defined to wrap around, so \`std::size_t(0) - 1\` is the largest \`size_t\` value. That is defined behavior, and it often breaks bounds checks, as the example below shows.`,
      },
      {
        title: 'The core list, and the tool that catches each',
        body: `| Undefined behavior | Example | What catches it |
|---|---|---|
| Out-of-bounds access | \`v[v.size()]\`, reading past a buffer | ASan |
| Use-after-free | Using a pointer after \`delete\`, or after a vector reallocates | ASan |
| Dangling reference to a dead local | \`return &local;\`, a \`string_view\` of a local | Some compiler warnings, ASan (\`stack-use-after-return\`, \`stack-use-after-scope\`) |
| Signed integer overflow | \`INT_MAX + 1\` | UBSan |
| Reading an uninitialized variable | \`int n; return n;\` | Warnings (\`-Wuninitialized\`, \`-Wmaybe-uninitialized\`), MemorySanitizer (Clang on Linux), Valgrind. Not ASan. |
| Data race | Two threads write one \`int\` without a lock | TSan (GCC or Clang). Not available in MSVC. |

A **data race** happens when two threads access the same memory at the same time, at least one of them writes, and nothing orders the accesses, such as a lock (\`std::mutex\`) or an atomic variable. **Valgrind** is a Linux tool that runs an unmodified program on a simulated processor and checks its memory use. It needs no rebuild, but it is much slower than the sanitizers.

UBSan's report for \`int y = x + 1;\` with \`x = INT_MAX\`:

\`\`\`text
ovf.cpp:6:9: runtime error: signed integer overflow: 2147483647 + 1 cannot be represented in type 'int'
\`\`\`

By default UBSan prints this and lets the program continue. In that run the program went on to print \`-2147483648\` and exit with status 0, so a test would still pass. Add \`-fno-sanitize-recover=undefined\`, and UBSan stops the program with a non-zero status instead.

Three limits to remember:

- Sanitizers only check code that runs. A bug on a path no test reaches stays hidden. **Fuzzing**, which feeds a function many generated inputs, finds those paths, and it pairs well with ASan.
- ASan and TSan cannot be in the same build, so CI runs them as separate jobs.
- MSVC supports ASan only. UBSan and TSan need GCC or Clang.`,
      },
      {
        title: 'Why "works on my machine" happens',
        body: `Memory is handed out from larger regions, so the bytes right after your buffer usually belong to your process and can be read. Reading them returns whatever is there. Nothing crashes, and the data is quietly wrong. Here is the agent's parser:

\`\`\`cpp
#include <cstdint>
#include <cstring>
#include <iostream>
#include <vector>

// Reads a 4-byte field that starts at offset off.
std::uint32_t read_u32(const std::vector<std::uint8_t>& buf, std::size_t off) {
    std::uint32_t v;
    std::memcpy(&v, buf.data() + off, 4);   // no check that off + 4 <= buf.size()
    return v;
}

int main() {
    std::vector<std::uint8_t> header = {0x4D, 0x5A, 0x90, 0x00, 0x03, 0x00};  // a truncated 6-byte file
    std::cout << read_u32(header, 4) << '\\n';
}
\`\`\`

\`0x4D 0x5A\` are the letters "MZ" that start every Windows executable, so this is the kind of header a security SDK reads all the time. \`read_u32(header, 4)\` reads bytes 4 to 7, but only bytes 4 and 5 exist. The plain build printed \`3\` and exited normally. Under ASan:

\`\`\`text
ERROR: AddressSanitizer: heap-buffer-overflow on address 0x502000000014 ...
READ of size 4 at 0x502000000014 thread T0
    #0 ... in memcpy
    #1 ... in read_u32(...) parser.cpp:9
0x502000000016 is located 0 bytes after 6-byte region [0x502000000010,0x502000000016)
\`\`\`

The same mechanism explains other "works here, fails there" bugs. An uninitialized variable reads whatever an earlier function call left in that memory, which differs between builds. An optimizer that **inlines** one more function (copies its body into the caller) can turn an unnoticed UB into a different result. Debug and Release builds, GCC and MSVC, and your laptop and a customer's machine can all produce different results from the same UB.`,
      },
    ],
    example: {
      title: 'Fix the truncated-header read',
      steps: [
        `Input: the 6-byte \`header\` and \`read_u32(header, 4)\`. The plain build returns a value built from 2 real bytes and 2 bytes of whatever follows, and a test that only checks "no crash" passes.`,
        `Build the test with \`-g -O1 -Wall -Wextra -fsanitize=address,undefined -fno-sanitize-recover=undefined\`. ASan reports \`heap-buffer-overflow\`, \`READ of size 4\`, in \`read_u32\` at the \`memcpy\` line, \`0 bytes after 6-byte region\`. Decision: the function must check the length before reading, and it must be able to return "no value".`,
        `Fix: return \`std::optional<std::uint32_t>\`, a value that is either present or empty (like Dart's \`int?\`, with \`std::nullopt\` as the empty value), and check with subtraction so nothing can wrap: \`if (buf.size() < 4 || off > buf.size() - 4) return std::nullopt;\`. Tests: offsets 0 and 2 return a value, offset 3 returns empty, and \`SIZE_MAX - 1\` (\`SIZE_MAX\` is the largest \`size_t\`) returns empty. All of them pass under ASan and UBSan.`,
        `Close alternative: \`if (off + 4 > buf.size()) return std::nullopt;\`. It looks right and passes the offset-3 test. But \`off\` comes from the file, and with \`off = SIZE_MAX - 1\` the unsigned sum \`off + 4\` wraps around to 2. The check passes, and the read goes out of bounds. ASan reports it as \`heap-buffer-overflow\`, \`2 bytes before 6-byte region\`.`,
      ],
      result: `The fixed parser refuses every offset that would read past the end, including huge offsets an attacker could choose, and the tests that prove it run under ASan and UBSan. The \`SIZE_MAX - 1\` test is the one that separates the correct check from the one that only looks correct.`,
    },
    agentMistake: `UBSan reports \`signed integer overflow\` in a loop that totals file sizes. The agent "fixes" the report:

\`\`\`cpp
#include <vector>

// Before: UBSan reports "signed integer overflow" for large inputs
int total_bytes(const std::vector<int>& sizes) {
    int total = 0;
    for (int s : sizes) total += s;
    return total;
}

// Agent's change: the report is gone
unsigned total_bytes_fixed(const std::vector<int>& sizes) {
    unsigned total = 0;
    for (int s : sizes) total += s;
    return total;
}
\`\`\`

Unsigned arithmetic wraps without UB, so UBSan has nothing to report, and the total is still wrong for large inputs. The agent silenced the tool instead of fixing the bug. The real fix is a type wide enough for the answer, such as \`std::int64_t\`, or an explicit limit check, plus a test whose sizes add up to more than 2,147,483,647, the largest \`int\`.

How to catch it in review: be suspicious of any diff that changes a type, adds \`__attribute__((no_sanitize(...)))\` (which switches sanitizer checks off for one function), or adds a sanitizer suppression right after a sanitizer report. Ask why the report was wrong. If it was not wrong, the code still has the bug.`,
    verify: `One build for memory and UB checks, and a separate one for races:

\`\`\`bash
# ASan + UBSan, warnings on, stop at the first UBSan report
g++ -std=c++20 -g -O1 -Wall -Wextra -fno-omit-frame-pointer \\
    -fsanitize=address,undefined -fno-sanitize-recover=undefined \\
    parser_test.cpp -o parser_test && ./parser_test

# TSan in its own build, because it cannot be combined with ASan
g++ -std=c++20 -g -O1 -fsanitize=thread queue_test.cpp -o queue_test && ./queue_test
\`\`\`

- Run the first build in WSL or Compiler Explorer, and the TSan build in WSL. With MSVC you get ASan only (\`/W4 /fsanitize=address\`).
- Add hostile inputs to the tests: empty input, truncated input, and huge offsets or lengths.
- For parsers, Clang's libFuzzer (\`clang++ -fsanitize=fuzzer,address\`) calls a function with generated inputs and stops at the first sanitizer report.`,
    misconception: {
      claim: 'Undefined behavior means the program crashes, so if the tests pass in both Debug and Release, there is none.',
      correction: `UB has no required outcome. A crash is the lucky case, because you notice it. The parser above returned a plausible number in a plain build. Passing tests show that the tested inputs gave the expected output on that build, nothing more. To find UB you need tools that check every access (ASan, UBSan, TSan) and inputs that reach the bad paths.`,
    },
    recap: [
      'UB means the standard places no requirements on the result. The compiler assumes it never happens, and the program may crash, print garbage or appear to work.',
      'ASan finds out-of-bounds, use-after-free and dangling stack accesses. UBSan finds signed overflow. TSan finds data races. Uninitialized reads need warnings, MemorySanitizer or Valgrind.',
      'Sanitizers only check code that runs, so tests need hostile inputs such as truncated files and huge offsets.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'Is `unsigned int x = UINT_MAX; x = x + 1;` undefined behavior? What about the same thing with `int` and `INT_MAX`?',
        answer: `The unsigned case is defined. Unsigned arithmetic wraps, so \`x\` becomes 0. The signed case is undefined behavior, and UBSan reports it as "signed integer overflow". The nearest wrong answer is "all overflow is UB". Only signed overflow is, which is exactly why switching to unsigned silences UBSan without fixing a wrong total.`,
      },
      {
        kind: 'scenario',
        question: 'A test passes in Debug but fails in Release with GCC. The diff added `if (count + 1 < count) return Error::Overflow;` where `count` is an `int`. What is going on, and what do you ask for?',
        answer: `The check relies on signed overflow, which is UB, so at \`-O2\` the optimizer may treat \`count + 1 < count\` as always false and delete the check. Debug builds do not optimize, so the check survives there. Ask for a check that never overflows, such as \`count == std::numeric_limits<int>::max()\`, and for a UBSan test that passes \`INT_MAX\`. The nearest wrong conclusion is "GCC has a bug". The compiler followed the language rules.`,
      },
      {
        kind: 'transfer',
        question: 'CI runs ASan only on Linux. A Windows-only function inside `#ifdef _WIN32` copies a registry value into a fixed-size buffer. How do you get sanitizer coverage for it?',
        answer: `Linux CI never compiles that function, because the preprocessor removes it, so you need a Windows build with MSVC's \`/fsanitize=address\` that runs the tests calling it. MSVC has no UBSan or TSan, so also move the platform-independent part, such as the length check and the copy, into code outside the \`#ifdef\`, where the Linux job checks it with ASan and UBSan. The nearest wrong answer is "Linux ASan already covers it". It covers only code that was compiled and run.`,
      },
    ],
    sources: [
      { title: 'cppreference: Undefined behavior', url: 'https://en.cppreference.com/w/cpp/language/ub' },
      { title: 'Clang: UndefinedBehaviorSanitizer', url: 'https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html' },
      { title: 'Clang: ThreadSanitizer', url: 'https://clang.llvm.org/docs/ThreadSanitizer.html' },
    ],
  },

  'memory-invalidation': {
    minutes: 25,
    problem: `An agent writes the archive-expansion step of a scanner. It loops over \`findings\`, and when a finding is an archive, it appends the files inside to the same \`findings\` vector. Small tests pass. On a folder with many archives, the scanner reports garbage paths or crashes. The loop kept using an iterator into memory that the vector had already freed.`,
    sections: [
      {
        title: 'How a vector grows',
        body: `\`std::vector<T>\` stores its elements in one contiguous block of heap memory. Its **size** is the number of elements in use. Its **capacity** is the number of elements the current block can hold.

\`push_back\` adds an element at the end. If size is less than capacity, it constructs the new element in the next free slot. If size equals capacity, it **reallocates**:

1. allocate a bigger block (how much bigger is up to the library, commonly 1.5 or 2 times);
2. move or copy the elements into the new block;
3. destroy the old elements and free the old block.

After a reallocation, every pointer, reference and iterator into the old block refers to freed memory. They are **invalidated**, and using one is undefined behavior. An **iterator** is an object that refers to one element of a container and can step to the next one. For a vector it is essentially a pointer into the block. \`begin()\` refers to the first element, and \`end()\` to the position just past the last one.

\`\`\`cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 3};
    std::cout << "capacity " << v.capacity() << '\\n';   // 3
    int& first = v[0];
    v.push_back(4);                                      // needs a 4th slot: reallocates
    std::cout << "capacity " << v.capacity() << '\\n';   // 6 with GCC's library
    std::cout << first << '\\n';                          // UB: first refers into the freed block
}
\`\`\`

Under ASan the last line reports \`heap-use-after-free\`, \`READ of size 4\`, at that line. The step-through diagram after these sections shows the old block being freed.

A Python list also over-allocates and moves its internal array as it grows, but your variables refer to the element objects, not into the array, so they stay valid. In C++ the elements themselves live in the block and move with it.`,
      },
      {
        title: 'Range-for hides the iterators',
        body: `A range-for loop is shorthand for an iterator loop. \`for (auto& x : v) { body }\` works roughly like this:

\`\`\`cpp
auto&& range = v;
for (auto it = range.begin(), end = range.end(); it != end; ++it) {
    auto& x = *it;
    // body
}
\`\`\`

\`end\` is computed once, before the first pass. If the body calls \`push_back\` on \`v\`, a reallocation leaves \`it\`, \`end\` and \`x\` all pointing into the freed block. Even without a reallocation, \`push_back\` invalidates \`end()\`, which the loop saved, so the loop is wrong either way.

\`\`\`cpp
#include <iostream>
#include <string>
#include <vector>

struct Finding { std::string path; bool is_archive; };

Finding scan_inner(const Finding& f) { return {f.path + "/inner.txt", false}; }

int main() {
    std::vector<Finding> findings = {{"a.zip", true}, {"b.txt", false}};
    for (const Finding& f : findings) {
        if (f.is_archive) {
            findings.push_back(scan_inner(f));   // may reallocate while the loop is running
        }
    }
    std::cout << findings.size() << '\\n';
}
\`\`\`

\`\`\`text
ERROR: AddressSanitizer: heap-use-after-free on address 0x5070000000d8 ...
READ of size 1 at 0x5070000000d8 thread T0
    #0 ... in main findings.cpp:12
freed by thread T0 here:
    #8 ... in main findings.cpp:13
previously allocated by thread T0 here:
    #7 ... in main findings.cpp:10
\`\`\`

The read is \`f.is_archive\` on line 12, on the second pass. The block was freed by the \`push_back\` on line 13 during the first pass.

Other languages refuse this loudly. Python raises \`RuntimeError: dictionary changed size during iteration\` for a dict, and Dart throws \`ConcurrentModificationError\`. C++ gives you no error, only undefined behavior.`,
      },
      {
        title: 'Rules for other containers, and safe patterns',
        body: `| Operation | What it invalidates |
|---|---|
| \`vector\` \`push_back\`, \`emplace_back\`, \`insert\` | Everything, if it reallocates. Otherwise, positions at or after the insertion point, including \`end()\` |
| \`vector::reserve(n)\` with \`n\` above capacity | Everything, because it reallocates |
| \`vector::erase\` | The erased element and everything after it, including \`end()\` |
| \`std::unordered_map\` insert that triggers a rehash | All iterators, but not pointers or references to elements |
| \`std::map\` or \`std::set\` insert | Nothing |
| \`std::map\` or \`std::set\` erase | Only the erased element |
| \`std::deque::push_back\` | All iterators, but not references to elements |

A **rehash** is when a hash map grows its table of buckets and redistributes its entries.

Safe patterns:

- **An index loop that re-reads \`size()\`**, and finishes reading an element before anything can grow the vector. It also visits the newly added items, which suits nested archives:

\`\`\`cpp
for (std::size_t i = 0; i < findings.size(); ++i) {
    if (findings[i].is_archive) {
        Finding inner = scan_inner(findings[i]);   // finish reading before the vector can grow
        findings.push_back(inner);
    }
}
\`\`\`

- **Collect, then append.** Push new items into a separate vector inside the loop, and add them after it ends.
- **Erase with the returned iterator**, \`it = v.erase(it);\`, or in C++20 use \`std::erase_if\`.
- \`reserve\` up front only when you know the final size. It is a speed optimization, not a guarantee for growth you cannot predict.`,
      },
    ],
    example: {
      title: 'Fix the archive-expansion loop',
      steps: [
        `Input: \`findings = {a.zip (archive), b.txt}\`, with size 2 and capacity 2. The loop is the range-for from the section above, which calls \`findings.push_back(scan_inner(f))\` for each archive.`,
        `Run under ASan. On the first pass, \`push_back\` needs a third slot and reallocates. The loop's iterator, its saved \`end\`, and \`f\` now point into the freed block. On the second pass, reading \`f.is_archive\` gives \`heap-use-after-free\` at line 12, freed at line 13.`,
        `Decision: switch to the index loop that re-reads \`findings.size()\` and finishes reading \`findings[i]\` before calling \`push_back\`. The vector ends as \`a.zip\`, \`b.txt\`, \`a.zip/inner.txt\`, and ASan is silent. The loop also scans the new item, which is what nested archives need.`,
        `Close alternative: call \`findings.reserve(findings.size() * 2)\` before the original loop. In this small test no reallocation happens, so ASan goes quiet. But every \`push_back\` still invalidates the loop's saved \`end\`, the new items are silently skipped, and a folder with more archives than you reserved for reallocates again. It hides the bug from the test instead of fixing it.`,
      ],
      result: `The index loop never holds an iterator, pointer or reference across a \`push_back\`, so a reallocation cannot leave anything dangling, and it processes nested archives too. ASan confirms the fix on an input that does reallocate.`,
    },
    agentMistake: `Erasing inside an iterator loop:

\`\`\`cpp
#include <vector>

struct Session { int id; bool expired; };

void drop_expired(std::vector<Session>& sessions) {
    for (auto it = sessions.begin(); it != sessions.end(); ++it) {
        if (it->expired) sessions.erase(it);   // it is invalid after erase, then ++it uses it
    }
}
\`\`\`

\`erase\` invalidates \`it\`, and the loop then increments it, which is undefined behavior. In practice the later elements shift left, so the loop skips the element right after each erased one, and erasing the last element steps \`it\` past \`end()\`, so the loop reads outside the vector. The fix uses the iterator that \`erase\` returns, or the C++20 one-line form:

\`\`\`cpp
#include <vector>

struct Session { int id; bool expired; };

void drop_expired(std::vector<Session>& sessions) {
    for (auto it = sessions.begin(); it != sessions.end(); ) {
        if (it->expired) it = sessions.erase(it);   // erase returns the next valid iterator
        else ++it;
    }
}

void drop_expired_cpp20(std::vector<Session>& sessions) {
    std::erase_if(sessions, [](const Session& s) { return s.expired; });
}
\`\`\`

The \`[](const Session& s) { return s.expired; }\` part is a **lambda**, a small unnamed function, like Dart's \`(s) => s.expired\`.

How to catch it in review: look for any \`push_back\`, \`emplace_back\`, \`insert\`, \`erase\`, \`resize\`, \`reserve\` or \`clear\` on a container while a loop, iterator, pointer or reference into the same container is still in use.`,
    verify: `- **ASan** reports \`heap-use-after-free\` when an invalidated vector iterator or reference is used after a reallocation:

\`\`\`bash
g++ -std=c++20 -g -O1 -fsanitize=address -fno-omit-frame-pointer findings.cpp -o findings && ./findings
\`\`\`

- **libstdc++ debug mode** checks iterators directly. Build the whole test with \`-D_GLIBCXX_DEBUG\`, and the range-for example stops with \`Error: attempt to increment a singular iterator.\`
- **MSVC Debug builds** turn on iterator debugging by default and usually stop at an assertion when an invalidated iterator is used.
- **Test inputs must force growth.** Use enough archives that the vector reallocates during the loop, or the bug may not show up at all.`,
    misconception: {
      claim: 'A reference to a vector element stays valid as long as that element is not erased.',
      correction: `Any growth can move every element. When \`push_back\` reallocates, all elements are moved to a new block and the old block is freed, so a reference to an element that was never touched still dangles. \`std::map\`, which keeps each element in its own heap node, does behave the way the claim describes. \`std::vector\` does not.`,
    },
    recap: [
      'A vector reallocates when size reaches capacity, and then every iterator, pointer and reference into it is invalid.',
      'Range-for saves `begin` and `end` once, so never change the size of a container inside a range-for over it.',
      'Use an index loop, a separate vector, or `erase` with its returned iterator, and verify with ASan or debug iterators on inputs that force growth.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'A vector holds 3 elements. You call `v.reserve(10)`, then take `int& r = v[0];`, then call `v.push_back(x)`. Is `r` still valid?',
        answer: `Yes. After \`reserve(10)\` the capacity is at least 10, so adding a fourth element does not reallocate, and only \`end()\` is invalidated. A reference taken before the \`reserve\` would be invalid, because \`reserve\` itself reallocated. The nearest wrong answer is "push_back always invalidates everything". It does so only when it has to reallocate.`,
      },
      {
        kind: 'scenario',
        question: 'An agent stores `const Engine* current = &engines[i];` in a member, and later code calls `engines.push_back(...)` when a new engine loads. What do you ask for?',
        answer: `The stored pointer dangles after any reallocation. Ask for a stable handle instead. Store the index or an engine ID and look it up when needed, or hold the engines as \`std::vector<std::unique_ptr<Engine>>\`, so only the small pointers move while the \`Engine\` objects stay where they are. The nearest wrong fix is a large \`reserve\`, which only works until the number of engines passes it.`,
      },
      {
        kind: 'transfer',
        question: 'In Python, adding keys to a dict while looping over it raises `RuntimeError`. What happens in C++ if you insert into a `std::unordered_map` while looping over it, and what is the safe pattern?',
        answer: `C++ raises no error. If an insert triggers a rehash, every iterator into the map is invalidated, including the loop's own, and continuing the loop is undefined behavior. Pointers and references to existing elements do stay valid, but the loop iterator does not. Collect the new keys in a separate vector during the loop and insert them after it. The nearest wrong belief is that it is safe because \`unordered_map\` elements never move. The elements stay put, but the iterators still break.`,
      },
    ],
    sources: [
      { title: 'cppreference: std::vector::push_back', url: 'https://en.cppreference.com/w/cpp/container/vector/push_back' },
      { title: 'cppreference: Containers library (iterator invalidation table)', url: 'https://en.cppreference.com/w/cpp/container' },
      { title: 'cppreference: Range-based for loop', url: 'https://en.cppreference.com/w/cpp/language/range-for' },
    ],
  },

  'memory-11152': {
    minutes: 35,
    problem: `In an interview you say that one of your merged AnyPS5 changes cut the memory spent on page bookkeeping by more than half. The interviewer asks why one 16 KiB page used to cost about 480 bytes, and what you would have checked if you had reviewed the change yourself. You shipped it through your AI agent harness, so now you need to explain it without the agent. This lesson gives you the mechanism in your own words: the cost, the change, the tradeoff and the proof.`,
    sections: [
      {
        title: 'Where the 480 bytes per page came from',
        body: `AnyPS5 runs PS5 programs (the **guest**) on a PC (the **host**). The guest uses **direct memory**, physical memory that a game allocates from the console's pool and then maps at virtual addresses (the addresses a program sees, which the system maps onto real memory). On Windows, the \`WindowsMappings::Map\` function records every mapped **page**, which here is a 16 KiB unit. One GiB holds 1,073,741,824 ÷ 16,384 = 65,536 pages.

The common case is a **resident run**, a range of pages of private direct memory that is mapped at exactly one address. Before the change, \`Map\` gave each page of such a run five heap objects:

1. a \`View\`, the per-page record of the mapping (128 bytes);
2. a \`SharedPage\`;
3. a \`Physical\`;
4. a node for that \`Physical\` in the \`physical\` map;
5. an aliases buffer, for other addresses the same page is mapped at.

Together they came to about 480 bytes per page.

A heap object costs more than its \`sizeof\`. Every \`new\`, and every map node or vector buffer (which use \`new\` underneath), goes through the **allocator**, the library code that hands out heap memory. A general-purpose allocator rounds each request up to its alignment, which is 16 bytes on 64-bit Windows, and keeps some bookkeeping for each block. A map stores each entry in its own heap node, and the node also holds links to other nodes besides the key and value (for \`std::map\`, typically three pointers and a color flag). So small objects pay a noticeable extra share, and five allocations pay it five times.

Per-page costs multiply by the page count:

| Per-page cost | Per GiB mapped (× 65,536) |
|---|---|
| 1 byte | 64 KiB |
| 8 bytes | 512 KiB |
| A 32-byte object that really uses 48 bytes after rounding and bookkeeping | 3 MiB |
| About 480 bytes (the old design) | About 30 MiB |

The test measured 30.9 MiB of private memory per GiB mapped, which matches this estimate. The worked example below checks the arithmetic.`,
      },
      {
        title: 'The change: keep one object, create the rest when needed',
        body: `The change rests on one observation. For a page that is never mapped at a second address, evicted, re-protected or pinned, the \`SharedPage\`, the \`Physical\` and the aliases buffer held only default values. (These are AnyPS5's own page operations. You only need to know that a plain resident page has been through none of them.) An object that holds only defaults carries no information, so its absence can mean "default".

After the change, a resident page keeps only its \`View\`:

- **Two small fields move into padding.** The pin count and the compare mark, two small per-page fields, now sit in **padding** inside \`View\`. Padding is the unused bytes the compiler inserts so that each member starts at an address that is a multiple of its alignment. \`View\` stays 128 bytes.
- **An index per run replaces a map node per page.** Resident runs are found through a per-run index keyed by **section** and offset. A section is the Windows kernel object behind shareable memory (what \`CreateFileMapping\` creates), and a mapping shows part of it at an address. A whole run is found through the index instead of through one \`physical\` map node for every page.
- **Lazy creation for the rest.** **Lazy creation** means creating an object the first time something needs it. \`demote\`, which runs when a page becomes shared, creates the \`SharedPage\` and \`Physical\` for each page at that moment. \`evict\` creates a \`Physical\` only for pages that hold data or carry a compare mark.

Padding in a small example (sizes on common 64-bit targets):

\`\`\`cpp
#include <cstdint>
#include <iostream>

struct A { std::uint64_t addr; std::uint8_t flags; };          // 8 + 1 bytes, padded to 16
struct B { std::uint64_t addr; std::uint8_t flags;
           std::uint8_t pin_count; std::uint16_t mark; };      // 8 + 1 + 1 + 2 = 12, padded to 16
static_assert(sizeof(B) == 16, "new fields must fit in the existing padding");

int main() { std::cout << sizeof(A) << ' ' << sizeof(B) << '\\n'; }   // 16 16
\`\`\`

\`static_assert\` checks a condition at compile time, so a later change that grows the struct fails to build.

Lazy creation in general looks like this (illustrative names, not the AnyPS5 code):

\`\`\`cpp
#include <memory>

struct Physical { int state = 0; };   // stands in for state needed once a page is shared or evicted

struct PageRecord {
    std::unique_ptr<Physical> physical;   // empty until something needs it

    Physical& physical_for_write() {
        if (!physical) physical = std::make_unique<Physical>();   // created on first use
        return *physical;
    }
};

int main() {
    PageRecord page;                      // one empty pointer, no Physical yet
    page.physical_for_write().state = 1;  // now the Physical exists
}
\`\`\`

In Python terms, it is the difference between filling a dict with a default entry for every key and storing only the keys whose values differ from the default, then reading with \`dict.get(key, default)\`.

The tradeoff is real, and you should state it before the interviewer does:

- The common case, private memory mapped once, became cheap.
- The cost moved to the shared case instead of disappearing. When a 1 GiB run becomes shared, \`demote\` creates 65,536 \`SharedPage\` and \`Physical\` pairs at that moment.
- The code now has two representations of a page, and every reader of \`Physical\` must handle "not created yet". That is where new bugs would hide.`,
      },
      {
        title: 'How the test proved it, and how to say it',
        body: `**Private bytes** is the memory committed to one process (promised by Windows and backed by RAM or the page file) that no other process can share. On Windows a program can read it from the \`PrivateUsage\` field that \`GetProcessMemoryInfo\` fills in, and Process Explorer shows it in its Private Bytes column. The new test maps 1 GiB, takes the private bytes the process gained beyond the mapped bytes themselves, and requires less than 16 MiB per GiB.

| Build | Run 1 | Run 2 | Run 3 | Result |
|---|---|---|---|---|
| main (before) | 30.90 MiB/GiB | 30.87 MiB/GiB | 30.92 MiB/GiB | Failed 3 of 3 |
| With the change | 13.40 MiB/GiB | 13.40 MiB/GiB | 13.40 MiB/GiB | Passed 3 of 3 |

That is (30.9 − 13.4) ÷ 30.9 ≈ 57% less. Why this test design is convincing:

- **It failed first.** Running it on main proved it can detect the problem, so its later pass means something.
- **The threshold sits between the two designs.** 16 is far below the old 30.9 and above the new 13.4, so a change that brings back per-page objects fails, while small noise does not.
- **Three runs per build** showed that the numbers are stable. The old runs differed by only 0.05 MiB/GiB.

What remains, 13.4 MiB per GiB, is about 214 bytes per page. The 128-byte \`View\` and its allocator overhead are part of it. If you are asked about the rest, say what you know and offer to check the code instead of guessing.

**How to say it.** Be plain that you built this with an AI coding agent inside your test-first harness, and then show that you understand it. A two-sentence version:

> On Windows, AnyPS5 kept five heap objects for every 16 KiB guest page, about 480 bytes per page, even though most of that state held only default values in the common private case. Working test-first through my agent harness, I added a test that maps 1 GiB and allows under 16 MiB of bookkeeping per GiB, which failed on main at 30.9 MiB and passed at 13.4 MiB after the change kept only the 128-byte \`View\` per page and created the other objects lazily when a page becomes shared or is evicted.`,
      },
    ],
    example: {
      title: 'Rebuild the numbers an interviewer will ask for',
      steps: [
        `Inputs: a 16 KiB page, 1 GiB mapped, and five heap objects per page before the change. 1 GiB ÷ 16 KiB = 65,536 pages, so the old design made 327,680 heap allocations for every GiB mapped.`,
        `Before: the test measured 30.9 MiB per GiB. 30.9 MiB ÷ 65,536 pages ≈ 494 bytes per page, which matches the estimate of about 480 bytes. A title that maps 13 GiB would pay 13 × 30.9 ≈ 400 MiB for bookkeeping alone.`,
        `Decision: for a resident page, the \`SharedPage\`, \`Physical\` and aliases buffer held only defaults. So keep the \`View\`, move the pin count and compare mark into its padding (still 128 bytes), find resident runs through a per-run index keyed by section and offset, and create \`SharedPage\` and \`Physical\` lazily in \`demote\` and \`evict\`.`,
        `After: 13.40 MiB per GiB, about 214 bytes per page and 57% less. The test with its 16 MiB threshold went from failing 3 of 3 runs to passing 3 of 3.`,
        `Close alternative: keep all five objects and make each one smaller. That trims some bytes, but each object is still a separate allocation that gets rounded up and carries bookkeeping, and there are still five per page. The number of objects per page is the multiplier, so removing objects wins. A custom pool allocator would cut the per-allocation overhead, but it would still store objects that hold nothing but defaults.`,
      ],
      result: `You can rebuild the headline numbers from the page size and the object count, explain why lazy creation beats shrinking, name the cost that moved to shared mappings, and show how a test that failed first proved the result.`,
    },
    agentMistake: `After a change like this, the risky edits are the next ones. Suppose an agent adds a feature that updates per-page state and assumes \`Physical\` always exists (illustrative names, not the AnyPS5 code):

\`\`\`cpp
void touch(PageRecord& page) {
    page.physical->state = 2;   // physical is empty for a resident page that was never shared
}
\`\`\`

For a resident page, \`physical\` is empty, so this is a null dereference. If the feature's tests only use shared pages, every test passes. A second mistake is adding a new per-page field to \`View\` that does not fit in the remaining padding. \`sizeof(View)\` grows past 128, and the growth is paid 65,536 times per GiB mapped.

How to catch it in review:

- Every access to a lazily created member must go through the creating accessor or a null check. Search the diff for \`->\` on those members.
- Ask for tests that run each operation on a resident page that was never shared, evicted or pinned.
- Guard the size with \`static_assert(sizeof(View) == 128)\`, and keep the memory-per-GiB test in the suite so it fails if per-page objects come back.`,
    verify: `- **A/B with the same test.** Run the memory test on main and on the branch, three times each, and record MiB per GiB. The change is proven when main fails, the branch passes, and the numbers are stable.
- **One way to read private bytes on Windows** (a sketch of the technique, not the AnyPS5 test). \`reinterpret_cast\` tells the compiler to treat the address as the older struct type that the function's signature expects:

\`\`\`cpp
#include <windows.h>
#include <psapi.h>
#include <cstddef>

std::size_t private_bytes() {
    PROCESS_MEMORY_COUNTERS_EX pmc{};
    pmc.cb = sizeof(pmc);
    GetProcessMemoryInfo(GetCurrentProcess(),
                         reinterpret_cast<PROCESS_MEMORY_COUNTERS*>(&pmc), sizeof(pmc));
    return pmc.PrivateUsage;
}
\`\`\`

Measure before and after mapping 1 GiB, subtract the mapped bytes, and divide by the number of GiB mapped.

- **Correctness, not just memory.** The existing tests for sharing, eviction, re-protection and pinning must still pass, because those are the paths that now create objects lazily.
- **Struct size.** A \`static_assert\` on \`sizeof(View)\` turns any growth into a compile error.`,
    misconception: {
      claim: 'The memory went down because the change made each per-page object smaller.',
      correction: `\`View\` stayed exactly 128 bytes. The saving came from not creating the \`SharedPage\`, \`Physical\`, map node and aliases buffer for resident pages, and from finding resident runs through a per-run index instead of per-page map nodes. The cost also moved to another case. A mapping that becomes shared still pays for its \`SharedPage\` and \`Physical\` objects, at the moment it becomes shared.`,
    },
    recap: [
      'Per-page bookkeeping multiplies by 65,536 per GiB, and every heap object adds allocator rounding and bookkeeping on top of its own size.',
      'The change kept only the 128-byte `View` for resident pages, moved two fields into its padding, indexed runs by section and offset, and created the other objects lazily in `demote` and `evict`.',
      'The cost moved to mappings that become shared, and a test that failed first at 30.9 MiB/GiB and then passed at 13.4 MiB/GiB proved the gain.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'Why does removing whole heap objects save more than shrinking them?',
        answer: `Each heap object is a separate allocation that is rounded up to the allocator's alignment and carries bookkeeping, and the object count is multiplied by 65,536 pages per GiB. Removing the objects removes their size and their per-allocation overhead together. Shrinking fields is the nearest wrong answer. A smaller object is still rounded up and still pays the overhead, and there would still be five per page.`,
      },
      {
        kind: 'scenario',
        question: 'A title maps a 1 GiB run of private direct memory, then maps the same run at a second address. What happens to memory under the new design, and is that a regression?',
        answer: `The run becomes shared, so \`demote\` creates a \`SharedPage\` and a \`Physical\` for every page, 65,536 pairs at that moment, and the bookkeeping for that mapping rises again. It is not a regression. By design, shared mappings pay for the state they actually need, and private ones pay nothing extra. You would still want a test or measurement for the shared case, and a check that creating 131,072 objects at once does not cause a noticeable pause. The nearest wrong answer is "lazy creation removed the cost". It moved the cost to the case that needs it.`,
      },
      {
        kind: 'transfer',
        question: 'An SDK keeps one record for every application it detects on an endpoint. Most records never have a vulnerability attached, but each record holds a full `VulnInfo` struct with default values. How would you apply the same idea, and how would you prove it?',
        answer: `Store vulnerability details only where they exist, for example in a \`std::unique_ptr<VulnInfo>\` that stays empty until a vulnerability is found, or in a separate map keyed by application ID. Prove it the same way as #11152. Write a memory test first with a threshold per 10,000 records, show that it fails before the change and passes after, and add tests for every code path that reads vulnerability info from a record that has none. The nearest wrong answer is to shrink \`VulnInfo\` but keep one per record, which keeps paying for information that is not there.`,
      },
    ],
    sources: [
      { title: 'AnyPS5 PR #11152: keep no per-page physical state for resident guest pages on Windows', url: 'https://github.com/boykopovar/AnyPS5/pull/11152' },
      { title: 'cppreference: Object (size, alignment and padding)', url: 'https://en.cppreference.com/w/cpp/language/object' },
      { title: 'Microsoft Learn: PROCESS_MEMORY_COUNTERS_EX', url: 'https://learn.microsoft.com/en-us/windows/win32/api/psapi/ns-psapi-process_memory_counters_ex' },
    ],
  },
};
