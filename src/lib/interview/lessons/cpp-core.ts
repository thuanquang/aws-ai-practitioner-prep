import type { InterviewLessonSet } from '../lesson-types';

/**
 * Module 1 (C++ foundations) and Module 2 (memory and ownership) of the OPSWAT interview track.
 * Full programs in these lessons were compiled with g++ 13.3 (-std=c++20) on Ubuntu 24.04 under WSL,
 * and the sanitizer, linker and gdb output shown was captured from those runs (addresses and paths trimmed).
 */
export const cppCoreLessons: InterviewLessonSet = {
  'foundations-setup': {
    minutes: 29,
    problem: `Picture your first review task on an SDK team. An **SDK**, short for software development kit, is a library that other companies build into their own products. An agent has changed the SDK's file parser, and every test passes. Can you trust it?

Not yet. A C++ program can read past the end of a buffer and still pass its tests. A **buffer** is a block of memory that holds data, like the bytes of the file being parsed. Nothing in the language stops a program from reading one byte too far.

So how would you ever notice? With a sanitizer. The **compiler** is the tool that turns your C++ source code into a program you can run. A **sanitizer** is an option you turn on in the compiler. With it on, the compiler adds checks to your program, so a bug like this stops the program with a report instead of passing silently.

Every later lesson needs a place where sanitizers actually work, and you already have one. Your laptop runs Ubuntu Linux inside Windows through WSL. **WSL** is short for Windows Subsystem for Linux, and it runs a real Linux system on your Windows PC.

The compiler in that Ubuntu is GCC. **GCC** is a widely used free compiler, and its C++ command is \`g++\`. Many Windows setups use a version of GCC ported to Windows, called MinGW GCC. Here's the catch: MinGW GCC is not such a place, and the first section shows why.`,
    sections: [
      {
        title: 'What a sanitizer adds to your program',
        body: `Let's start with a bug you can see. In C#, \`list[3]\` on a 3-item list stops with an \`ArgumentOutOfRangeException\`. That error tells you the index was too big. C++ makes a different trade.

A \`std::vector\` is the standard growable array in C++, the same idea as C#'s \`List<T>\`. If you write \`v[3]\` on a 3-element vector, C++ does no check at all. The result is **undefined behavior**, or UB for short. Undefined behavior means the C++ standard makes no promise about what happens. The program may crash, may print garbage, or may appear to work.

\`\`\`cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 3};
    int i = 3;  // planted bug: the valid indexes are 0, 1 and 2
    std::cout << v[i] << '\\n';
}
\`\`\`

You don't need every line of this yet, because the next lesson explains the syntax. For now, three pieces are enough. The \`#include\` lines bring in parts of the standard library. \`main\` is where the program starts, like C#'s \`Main\`. And \`std::cout << v[i] << '\\n'\` prints \`v[i]\` and then a newline, like \`Console.WriteLine(v[i])\`.

So what happens when you run it? Built normally with g++ 13 on Ubuntu, this printed \`0\` and exited with exit status 0. The **exit status** is the number a program hands back when it ends, and 0 means success. Nothing told you anything was wrong.

**AddressSanitizer**, or ASan, changes that. It has two parts, and you need both:

1. **Compiler instrumentation.** The compiler inserts a small check before every memory read and write in your code.
2. **A runtime library.** This is code that runs alongside your program and hands out heap memory. The **heap** is memory a program requests while it runs, and \`std::vector\` keeps its elements there. Normally the standard library hands out heap blocks and takes them back. With ASan on, its own library does that job instead.

That lets ASan guard every block. It surrounds each block with a few bytes the program must never touch, called **red zones**. And when a block is given back, ASan keeps it off-limits for a while instead of reusing it at once.

When the program touches a red zone or freed memory, ASan stops it and prints a report. That catches three kinds of bug:

- **Out-of-bounds access** is reading or writing outside the limits of a block.
- **Use-after-free** is using memory after it was given back.
- **Double free** is giving the same block back twice.

On Linux, ASan also reports leaks when the program exits. A **leak** is memory that was never given back. A built-in part of ASan called **LeakSanitizer** does this check.

What does all that checking cost? **Clang** is the other major open-source C++ compiler besides GCC, and its documentation gives a typical slowdown of about 2x. That's why ASan belongs in test builds, not in the product you ship.

You'll meet two more sanitizers later:

- **UndefinedBehaviorSanitizer**, or UBSan, checks risky operations such as signed integer overflow. **Signed integer overflow** is a calculation on a type like \`int\` that goes past the largest value the type can hold.
- **ThreadSanitizer**, or TSan, finds data races.

A data race needs two more words. A **thread** is a sequence of instructions that runs on its own. A program can run several threads at the same time, all sharing the program's memory. A **data race** is two threads using the same memory at the same time, with at least one of them writing and nothing making them take turns. The concurrency module teaches threads properly.

Why does MinGW GCC fail here? Both parts of a sanitizer have to exist for your toolchain. Your **toolchain** is the set of tools you build with: the compiler, the linker and the libraries. The **linker** is the tool that joins separately compiled pieces into one program.

MinGW GCC on Windows does not ship an ASan runtime library. So if you turn ASan on with its compiler option, \`-fsanitize=address\`, the build fails there, usually at the link step, where your compiled code is joined with its libraries. The build lesson explains linking. Windows itself can still run ASan, through MSVC. **MSVC** is Microsoft's compiler.`,
      },
      {
        title: 'Where to run your code',
        body: `You have three places that can run sanitizers. Here they are side by side:

| Place | ASan | UBSan | TSan | Use it for |
|---|---|---|---|---|
| WSL Ubuntu with g++ (already on your laptop) | Yes, with leak reports | Yes | Yes | Your main place: real tests, multi-file builds, and the extra tools listed below |
| Compiler Explorer (godbolt.org) | Yes | Yes | Use WSL | Zero setup: quick one-file experiments, and sharing a link |
| MSVC (Visual Studio 2022) | Yes, \`/fsanitize=address\` | No | No | The Windows-native option, for code that calls Windows APIs |

So which one should you use? Most of the time, WSL. It runs a real Ubuntu inside Windows, and yours already has GCC 13.3. It's also the only one of the three that supports all three sanitizers and leak reports, and it runs the extra tools that later lessons need. You'll install those in a moment.

To use it, type \`wsl\` in PowerShell or Git Bash. That opens the Ubuntu shell. Go to your file's folder with \`cd\`. Your Windows \`C:\` drive appears in Ubuntu as \`/mnt/c\`. Then build with sanitizers:

\`\`\`bash
wsl                                   # opens the Ubuntu shell
g++ -std=c++20 -g -fsanitize=address,undefined oob.cpp && ./a.out
\`\`\`

Let's read that build line piece by piece:

- \`-fsanitize=address,undefined\` turns on ASan and UBSan together. An option like this, added to a command, is called a **flag**.
- \`-std=c++20\` selects the 2020 version of the C++ language.
- \`-g\` adds debug information, so reports can name the file and line.
- Without \`-o\`, g++ names the program \`a.out\`.
- \`&&\` runs the second command only if the first one succeeded.
- \`./a.out\` runs the program in the current folder.

Later lessons need four more tools. When this lesson was checked, your Ubuntu had g++ but none of these four:

- **gdb** is a debugger. A **debugger** is a tool that pauses a running program so you can look inside it.
- **CMake** is a build tool.
- Clang is the second compiler, the one from the first section.
- **clang-tidy** is a tool that flags suspicious code.

Install them once inside Ubuntu with \`sudo apt update && sudo apt install -y gdb cmake clang clang-tidy\`. \`sudo\` runs a command as administrator, and \`apt\` is Ubuntu's package installer.

**Compiler Explorer** at https://godbolt.org is the option with no setup at all. It compiles your code in the browser, on Linux servers. Pick an x86-64 gcc or clang compiler and put these flags in the compiler options box:

\`\`\`text
-std=c++20 -g -O1 -fsanitize=address,undefined -fno-omit-frame-pointer
\`\`\`

Then turn on execution, either with an output option on the compiler pane or with a separate executor pane, so you see the program's output.

Two of those flags are new. \`-O1\` is light optimization that keeps the sanitized program reasonably fast. \`-fno-omit-frame-pointer\` keeps stack traces accurate. A **stack trace** is the list of active function calls that a report prints, and the next section reads one. You can add both flags in WSL too.

MSVC is the Windows-native option. It supports ASan with \`/fsanitize=address\`, but not UBSan or TSan. So when would you reach for it? When the code under test calls Windows APIs that don't exist on Linux. An **API**, short for application programming interface, is the set of functions a system offers to programs. In Visual Studio, the switch is in the project's Properties, under C/C++, General, Enable Address Sanitizer.`,
      },
      {
        title: 'Reading an ASan report',
        body: `Here is the report for the program above, built in WSL with \`-g -O1 -fsanitize=address,undefined -fno-omit-frame-pointer\`. The addresses and paths are shortened.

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

It looks like noise at first, but it's very regular. The long numbers are memory addresses. Every byte of memory has a number, and an **address** is that number. These name the bytes involved. They are written in hexadecimal. **Hexadecimal** is base 16, and it's marked by \`0x\`. You'll only ever compare them, never convert them.

One number is not an address. The \`==749818==\` at the start is the process ID. That's the number the system gave this run of the program.

Read the report from the top, in four parts:

1. **The kind of bug.** \`heap-buffer-overflow\` means an access outside a block of heap memory.
2. **The access.** \`READ of size 4\` is one 4-byte \`int\` being read. \`thread T0\` names the thread that read it. T0 is the program's first thread, the one that runs \`main\`.
3. **Where it happened.** The lines starting with \`#\` are the stack trace. It shows the chain of function calls that was active at that moment. \`#0\` is the innermost call. Here it is \`main\` at line 7, the \`std::cout << v[i]\` line.
4. **Which memory.** \`0 bytes after 12-byte region\` means the read started right after a 12-byte block. That block holds the vector's three 4-byte ints. The \`allocated by\` trace shows the vector was created on line 5.

After the report, the program exits with a non-zero status. A **test runner** is the tool that runs your tests and records which ones passed. The non-zero status is what makes it count a failure instead of a pass.`,
      },
    ],
    example: {
      title: 'Watch ASan catch a bug you planted',
      steps: [
        `Your first job is to prove that your setup really runs ASan. The input is the 3-element vector program above. With \`i = 3\`, \`v[i]\` reads one \`int\` past the end.`,
        `Open \`wsl\` and build without sanitizers first: \`g++ -std=c++20 -g oob.cpp -o oob && ./oob\`. It printed \`0\` and exited with status 0. The bug is there, and nothing reports it.`,
        `Now rebuild the same file with \`-g -O1 -fsanitize=address,undefined -fno-omit-frame-pointer\` and run it again. This time ASan stops the program. The report says \`heap-buffer-overflow\` and \`READ of size 4\`, and frame \`#0\` is at \`oob.cpp:7\`. Read the bug kind first, then find the first frame in your own file.`,
        `Why not something else? One close alternative is adding the same flag to a MinGW GCC build. With no ASan runtime, that build fails, usually at the link step. Another is \`v.at(i)\`, which checks the index and throws \`std::out_of_range\`. That suits production code. But it only protects calls to \`at\`, while ASan checks every access, including \`[]\` and raw pointers. A **raw pointer** is a variable that holds a memory address, and the memory lessons cover them.`,
      ],
      result: `Same source, two builds, two outcomes. The plain build printed a number and exited normally. The ASan build stopped at line 7 with a report and a non-zero exit status. That's the real test of a setup: your setup is proven when a known bug fails loudly.`,
    },
    agentMistake: `Here's a mistake to watch for. You ask an agent to "add AddressSanitizer to the parser tests". It edits \`CMakeLists.txt\`. That is the file CMake reads to generate the compiler and linker commands, and the build lesson covers it. The agent adds this line:

\`\`\`cmake
target_compile_options(parser_test PRIVATE -fsanitize=address)
\`\`\`

\`parser_test\` is the name of the test program being built. \`PRIVATE\` means the option applies to that program alone.

So what's wrong? The flag is only on the compile step. GCC and Clang also need it on the link step, because that's where the ASan runtime gets added. Without it, the link fails with errors such as \`undefined reference to __asan_stack_malloc_2\`. A common next "fix" is to delete the flag. After that the tests pass, with no checks at all. The correct change has both lines:

\`\`\`cmake
target_compile_options(parser_test PRIVATE -fsanitize=address -fno-omit-frame-pointer)
target_link_options(parser_test PRIVATE -fsanitize=address)
\`\`\`

How to catch it in review:

- Look for the flag on both the compile side and the link side.
- Run \`cmake --build build --verbose\` to see the real compiler and linker commands.
- Ask for a canary test. A **canary test** is a test with a planted bug, which is expected to fail under ASan. If the canary passes, the sanitizer is not active, whatever the agent says.`,
    verify: `**WSL Ubuntu, your main place:** open it with \`wsl\`, then run:

\`\`\`bash
g++ -std=c++20 -g -O1 -fsanitize=address,undefined -fno-omit-frame-pointer oob.cpp -o oob
./oob; echo "exit status: $?"
\`\`\`

\`$?\` holds the exit status of the last command. The check passes when the report says \`heap-buffer-overflow\`, names \`oob.cpp:7\`, and the exit status is not 0.

**MSVC**, from a Developer Command Prompt for Visual Studio 2022:

\`\`\`bat
cl /std:c++20 /Zi /EHsc /fsanitize=address oob.cpp
oob.exe
\`\`\`

\`/Zi\` adds debug information. \`/EHsc\` turns on standard C++ exception handling. Run the program from the same prompt, because Windows has to find the ASan runtime, which comes as a DLL. A **DLL** is a library file that a Windows program loads when it runs.

**Compiler Explorer:** paste the program, add the flags from the Compiler Explorer part of the second section, turn on execution, and read the report in the output pane.

**In CI.** Continuous integration, or **CI**, means a server builds and tests every change automatically. CMake comes with its own test runner, called **CTest**. Register the canary with CTest as a test that is expected to fail, using \`set_tests_properties(asan_canary PROPERTIES WILL_FAIL TRUE)\`.

\`WILL_FAIL TRUE\` flips the result. The non-zero exit that ASan causes now counts as a pass, and a normal exit counts as a failure. So if anyone ever switches the sanitizer off, the canary program exits normally, CTest marks it as failed, and the build goes red.`,
    misconception: {
      claim: `My program runs without crashing and the tests pass, so it has no memory bugs.`,
      correction: `This feels true, and it isn't. Undefined behavior has no required outcome, and "appears to work" is one of the possible outcomes. You saw it above: the out-of-bounds read printed 0 and exited normally. A sanitizer turns that silent bug into a loud failure. But it only checks the code your tests actually run, so a bug on a path no test reaches stays hidden.`,
    },
    recap: [
      `A sanitizer has two parts: checks the compiler adds, and a runtime library. Both must exist for your toolchain, and MinGW GCC on Windows has no ASan runtime.`,
      `Use your WSL Ubuntu for real builds with ASan, UBSan, TSan and leak reports. Use Compiler Explorer for quick one-file checks with no setup, and MSVC with \`/fsanitize=address\` (ASan only) for code that runs only on Windows.`,
      `Read an ASan report in order: the kind of bug, the access size, the first frame in your own code, then where the memory was allocated.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `You add \`-fsanitize=address\` to a MinGW GCC build on Windows. Why don't you get AddressSanitizer?`,
        answer: `Because ASan needs two things. The compiler adds the checks, but a runtime library has to manage the red zones and print the reports. MinGW GCC doesn't ship that runtime for Windows, so the build fails, usually when linking. It's tempting to say "Windows can't run ASan", but it can: MSVC runs ASan on Windows with \`/fsanitize=address\`. The limit is in the toolchain.`,
      },
      {
        kind: 'scenario',
        question: `You have two changes to check. The first is a multi-threaded scan queue, and you want to find data races. The second is a helper that reads the Windows registry, which is the Windows settings database, and you want to find heap overflows. Where do you run each check?`,
        answer: `Run the scan queue under ThreadSanitizer in WSL. TSan works with GCC and Clang on Linux, and MSVC doesn't support it. Run the registry helper with MSVC and \`/fsanitize=address\`. The registry API exists only on Windows, so that code can't run in WSL. The nearest wrong answer is to run both in MSVC. That gives you ASan for the registry helper, but no race detection at all.`,
      },
      {
        kind: 'transfer',
        question: `An agent reports "ASan clean" for the parser tests. What one extra test would make you trust that claim, and why?`,
        answer: `A canary test with a planted bug, such as this lesson's out-of-bounds read, built with the same flags as the parser tests. If ASan is active, the canary fails with a report. If the canary passes, the flag was dropped somewhere, and "clean" really meant "not checked". Re-running the parser tests several times doesn't help. Repeating a build that has no ASan proves nothing.`,
      },
    ],
    sources: [
      { title: 'Clang: AddressSanitizer', url: 'https://clang.llvm.org/docs/AddressSanitizer.html' },
      { title: 'Microsoft Learn: AddressSanitizer (MSVC)', url: 'https://learn.microsoft.com/en-us/cpp/sanitizers/asan' },
      { title: 'GCC: Program Instrumentation Options', url: 'https://gcc.gnu.org/onlinedocs/gcc/Instrumentation-Options.html' },
    ],
  },
  'foundations-syntax': {
    minutes: 35,
    problem: `An agent writes a loop that marks every scan result as reported. The code compiles. Then the test fails, because nothing was marked.

So what happened? In C++, the loop variable was a separate copy of each result. The loop marked the copies, and the copies were thrown away. The same loop in C# would have worked. There, a \`foreach\` over a list of \`ScanResult\` class objects gives you a loop variable that refers to the object in the list.

Most of your early C++ surprises will come from a handful of differences like this one. This lesson walks through them, so you can spot them quickly in a diff.`,
    sections: [
      {
        title: 'In C++, every type behaves like a C# struct',
        body: `Let's start from what you know. In C#, the keyword decides how a variable behaves:

- A \`class\` is a **reference type**. The variable holds a reference, and in C# a reference is a handle that points to an object stored elsewhere in memory. So \`b = a\` gives you two names for one object, and a change made through \`b\` is visible through \`a\`.
- A \`struct\` is a **value type**. The variable holds the data itself, so \`b = a\` makes a separate copy.

Here's the big shift. In C++, every type behaves like a C# struct, including types declared with \`class\`. A variable of class type *is* the object. So \`Point b = a;\` creates a second, separate object with the same values. This is called **value semantics**.

Then what's the difference between \`struct\` and \`class\` in C++? Only the default access. Members of a \`struct\` are public unless you say otherwise, and members of a \`class\` are private.

When you want to refer to an existing object instead of copying it, you have to say so. C++ gives you two ways:

- A C++ **reference**, written \`Point&\`, is another name for an existing object. It must be attached when it is declared, and it can't be moved to a different object later. It works like a C# \`ref\` parameter, which lets a method change the caller's own variable.
- A **pointer**, written \`Point*\`, is a variable that holds a memory address. While a program runs, its memory is a long row of bytes, and each byte has a number. That number is the byte's **address**. \`&a\` gives the address of \`a\`, and \`p->y\` follows the pointer to reach the member \`y\`. A pointer can also be \`nullptr\`, which is C++'s null. It means the pointer points to nothing.

If pointers feel new, that's normal. C# allows them only in code marked \`unsafe\`, which a project has to switch on, so most C# code never uses them. The memory lessons teach them step by step.

One thing trips up almost everyone: \`&\` has two jobs. After a type in a declaration, as in \`Point& r\`, it makes a reference. In front of a variable in an expression, as in \`&a\`, it gives that variable's address.

\`*\` has two jobs as well. In a declaration, as in \`Point* p\`, it makes a pointer. In an expression, as in \`*p\`, it follows the pointer to the object it points at.

The code below uses a few more pieces of syntax:

- \`std::cout << x\` prints \`x\`, like \`Console.Write(x)\`. Each further \`<<\` adds one more item to print. Below, \`' '\` is a space and \`'\\n'\` is a newline.
- The \`std::\` prefix names the namespace of the standard library. A **namespace** is a named group that keeps its names apart from yours, as \`System\` does in C#'s \`System.Console\`. C++ writes \`::\` where C# writes \`.\` between a namespace and a name.
- \`main\` is where the program starts, like C#'s \`Main\`.
- \`#include <iostream>\` makes \`std::cout\` available. The last section explains \`#include\`.

\`\`\`cpp
#include <iostream>

struct Point { int x; int y; };

int main() {
    Point a{1, 2};        // braces set the members in order: x = 1, y = 2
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

Function parameters follow the same rule. A parameter declared as \`std::vector<int> v\` receives a copy of the whole vector.

You'll need three vector words for the next example. \`std::vector\` is the standard growable array, the C++ counterpart of \`List<T>\`. \`push_back\` adds an item at the end, like C#'s \`Add\`. And \`size()\` is the item count, like \`Count\`.

The first function below changes only its own copy. The second one has \`&\`, so it receives a reference and changes the caller's vector.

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
\`\`\`

Compare that with C#. There, \`void Add(List<int> v) { v.Add(4); }\` does change the caller's list. \`List<T>\` is a class, so only the reference is copied, and both names lead to the same list.`,
      },
      {
        title: 'Types, numbers and cleanup: what changes from C#',
        body: `Some of this will feel familiar. C++ checks types at compile time, as C# does. **Compile time** is while the compiler translates your code, before the program ever runs. So putting text into an \`int\` is an error you see before running anything. \`auto x = 1;\` asks the compiler to work out the type, which is \`int\`, and \`x\` stays an \`int\` forever. C#'s \`var\` does the same.

Built-in number types have fixed sizes. In C++, \`int\` is 32 bits on every mainstream platform, although the standard only promises at least 16. \`std::int64_t\` is exactly 64 bits, like C#'s \`long\`.

Now a trap that will be new to you. \`std::size_t\` is the type C++ uses for sizes and indexes, and it is unsigned. An **unsigned** type holds no negative numbers. Unsigned arithmetic wraps around below zero, so \`v.size() - 1\` on an empty vector is a huge number, not -1. C# uses a plain \`int\` for a list's \`Count\`, so you've never had to think about this.

Overflow is different too. In C++, overflow of a signed type such as \`int\` is undefined behavior. **Undefined behavior**, or UB, means the standard places no requirement at all on the result. The undefined behavior lesson shows what the optimizer does with that. The **optimizer** is the part of the compiler that rewrites code to run faster.

C# defines the result instead. In a default project, \`int.MaxValue + 1\` silently wraps around to \`-2147483648\`. Inside a \`checked\` block, which asks C# to test each calculation, it stops with an \`OverflowException\` error instead.

Local variables of built-in types are not set for you. After \`int count;\` the variable holds whatever bytes were already in that memory. Reading it before assigning a value is undefined behavior in C++17 and C++20, which are the 2017 and 2020 versions of the language standard. So always write \`int count = 0;\`. C# refuses to compile code that reads a local variable before giving it a value. C++ compiles it.

The biggest difference is cleanup. C++ has no garbage collector. A **garbage collector** is the part of .NET that frees objects nobody uses any more. Instead, each C++ object is destroyed at a known point, usually the closing brace of the block that created it. At that moment its destructor runs.

A **destructor** is a special member function, written \`~Type()\`, that releases what the object holds. A **member function** is a function that belongs to a class. C# calls it a method.

Watch that syntax, because C# uses \`~Type()\` for something else. In C#, \`~Type()\` declares a **finalizer**. The garbage collector runs a finalizer at a time you don't control, possibly long after the object was last used. A C++ destructor runs exactly when the object's lifetime ends. Its job is closer to C#'s \`Dispose()\`, the cleanup method that a \`using\` block calls when the block ends. The difference is that C++ calls the destructor for every object, automatically.

Here's the whole comparison in one place:

| | C# | C++ |
|---|---|---|
| \`b = a\` with a \`class\` type | Same object | A copy, unless \`b\` is a reference or pointer |
| \`b = a\` with a \`struct\` type | A copy | A copy (\`struct\` and \`class\` behave the same) |
| Passing to a function | Class: the method sees the caller's object. Struct: the method gets a copy | A copy, unless the parameter is a reference, \`T&\`, or a pointer, \`T*\`. Here \`T\` stands for any type |
| When types are checked | Compile time | Compile time |
| \`int\` overflow | Wraps around, or an \`OverflowException\` inside \`checked\` | Undefined behavior |
| Reading an unassigned local | Compile error | Compiles for \`int\`, and it is UB |
| \`~Type()\` | Finalizer, run by the garbage collector at an unknown time | Destructor, run at a known point, such as the closing brace |
| Using code from other files | A project reference, no headers | \`#include\` pastes a header's text |`,
      },
      {
        title: 'Headers and source files',
        body: `Why does C++ split code into two kinds of file? C# reads all of a project's \`.cs\` files together, so a method in one file can see a method in another. C++ compiles each \`.cpp\` file on its own. So each file has to be told what exists elsewhere, and headers are how you tell it.

- A **header** is a \`.h\` or \`.hpp\` file. It holds declarations. A **declaration** says that a name exists and what its type is, for example a function's name, parameters and return type.
- A **source file** is a \`.cpp\` file. It holds definitions. A **definition** is the actual function body.

C# has nothing like this split. A C# method is declared and written in one place.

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

Let's read the new parts.

The parameter \`const std::vector<std::string>& verdicts\` is a read-only reference. The function sees the caller's vector without copying it, and \`const\` makes the compiler reject any change to it.

The line \`for (const std::string& v : verdicts)\` is a range-for loop. A **range-for** loop visits each element in turn, like C#'s \`foreach\`. The \`&\` makes \`v\` a reference to each element, and \`const\` means the loop only reads.

Now \`#include\`. \`#include "scan.h"\` copies the text of the header into the file at that line, before compiling. Quotes are for your own headers, and angle brackets, as in \`<vector>\`, are for the standard library's. That's plain text pasting. A C# line such as \`using System;\` is different. It pastes nothing, and only lets you write \`Console\` instead of \`System.Console\`.

Finally, \`#pragma once\` stops the same header from being pasted twice into one file. The next lesson shows how separately compiled \`.cpp\` files are joined into one program.`,
      },
    ],
    example: {
      title: 'Find why the "mark as reported" loop did nothing',
      steps: [
        `Start with the input. \`std::vector<ScanResult> results\` holds three items, each with \`reported = false\`. The agent's loop is \`for (auto r : results) { r.reported = true; }\`. The test checks \`results[0].reported\`, and it fails.`,
        `So why? \`auto r\` declares a new \`ScanResult\` on every pass, copied from the element. The assignment changes that copy, and the copy is destroyed at the end of the pass. The vector never changes.`,
        `So change the loop to \`for (auto& r : results)\`. Now \`r\` is a reference, another name for the element inside the vector, so the assignment changes the element itself. The test passes.`,
        `What about the close alternative, \`for (const auto& r : results)\`? It also avoids the copy. But \`const\` forbids changes through \`r\`, so \`r.reported = true\` doesn't compile. That form is right for loops that only read, and wrong for this one.`,
      ],
      result: `With \`auto&\`, all three elements end with \`reported == true\` and the test passes.

Why is this bug so easy for a C# reader to miss? Because a C# \`foreach\` over a list of class objects gives the loop variable a reference to each object. And even if \`ScanResult\` were a C# struct, so that the loop variable was a copy, C# would refuse to compile \`r.Reported = true\` ("Cannot modify members of 'r' because it is a 'foreach iteration variable'"). C++ compiles the same mistake and quietly changes a copy.`,
    },
    agentMistake: `Here's the same bug in a form that hides better: a getter that returns a copy, and a caller that changes the copy.

You need two bits of class syntax to read it. In a \`class\`, members after \`public:\` can be used by any code, and members after \`private:\` only by the class's own member functions. A trailing underscore, as in \`sigs_\`, is a common naming habit for private data.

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

This compiles without a warning and does nothing. Why? A return type without \`&\` hands the caller a new copy. The agent's code adds the signature to that copy, and the copy is destroyed at the end of the line.

It looks just like the C# line \`engine.Signatures.Add(newSig)\`. In C#, that line would change the engine's own list, because getting a \`List<string>\` from an object hands back a reference to the same list.

How to catch it in review:

- Look at the return type. \`std::vector<std::string>\` with no \`&\` is a new copy for the caller.
- Be suspicious of any call that changes the result of a function that returns by value.
- Ask for a test that checks the engine's state after the call, for example that the signature count went up by one.

The usual fix is a member function of \`Engine\`, such as \`void add_signature(const std::string& sig)\`, that changes \`sigs_\` directly.`,
    verify: `Test the effect, not only that the code compiles. For bugs about values and references, the useful assertion is about the state after the call:

\`\`\`cpp
#include <cassert>
#include <vector>

struct ScanResult { bool reported = false; };

void mark_all_reported(std::vector<ScanResult>& results) {
    for (auto& r : results) r.reported = true;   // with "auto r" the assert below fails
}

int main() {
    std::vector<ScanResult> results(3);   // three ScanResults, each with reported = false
    mark_all_reported(results);
    assert(results[0].reported && results[2].reported);
}
\`\`\`

Run it in WSL with \`g++ -std=c++20 -g test.cpp -o test && ./test\`. \`assert\` stops the program with a message when its condition is false. So if anyone changes \`auto&\` back to \`auto\`, this test fails.`,
    misconception: {
      claim: `\`auto\` works like C#'s \`var\`, so \`auto x = v[0];\` gives you the element itself, the way \`var x = list[0];\` does for a list of class objects.`,
      correction: `Close, but here's the catch. \`v[0]\` does return a reference. But when \`auto\` works out the type, it drops the reference, and it drops a \`const\` on the element too. So \`auto x = v[0];\` makes a copy, and changes to \`x\` don't reach the vector.

In C# terms, every C++ element behaves like a struct, and \`var x = list[0];\` copies a struct too. Write \`auto& x = v[0];\` to change the element, or \`const auto& x = v[0];\` to read it without copying.`,
    },
    recap: [
      `A C++ variable of class type is the object itself, like a C# struct, even when the type is declared with \`class\`. \`=\` and by-value parameters copy. To refer to an existing object, use \`&\` for a reference or \`*\` for a pointer.`,
      `Types are fixed at compile time, and number types have fixed sizes. Unlike C#, signed overflow and reading an unassigned local are undefined behavior. And \`~Type()\` is a destructor that runs at a known point, not a finalizer.`,
      `Headers declare, \`.cpp\` files define, and \`#include\` pastes text.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `In C++, after \`std::string a = "x"; std::string b = a; b += "y";\`, what is \`a\`? And in C#, what does \`var a = new List<string> { "x" }; var b = a; b.Add("y");\` leave in \`a\`?`,
        answer: `In C++, \`a\` is still \`"x"\`, because \`b\` is a separate copy. In C#, \`a\` holds \`"x"\` and \`"y"\`, because \`List<string>\` is a class and \`b\` is a second reference to the same list. You might think strings are a special case in C++. They aren't. Every class type is copied by \`=\`, including \`std::vector\` and your own structs and classes.`,
      },
      {
        kind: 'scenario',
        question: `An agent changes \`void apply(Policy p)\` to \`void apply(Policy& p)\` "for performance". The function only reads \`p\`. What do you ask for, and why?`,
        answer: `Ask for \`const Policy&\`. It avoids the copy just like \`Policy&\` does, and \`const\` promises that \`apply\` won't change the caller's policy. The compiler enforces that promise. Plain \`Policy&\` lets \`apply\` modify the caller's object. It also can't accept a \`const\` policy or a temporary. A **temporary** is an unnamed value, such as the result of a function call. What about keeping \`Policy p\` by value? That's fine for small types, but for a large \`Policy\` it copies every member on each call.`,
      },
      {
        kind: 'transfer',
        question: `This C# method is ported to C++: \`void Reset(Dictionary<string, int> counters) { counters.Clear(); }\`. The agent writes \`void reset(std::map<std::string, int> counters) { counters.clear(); }\`. Here \`std::map\` is a sorted dictionary. What happens, and what test would show it?`,
        answer: `The C++ function clears its own copy of the map, and the caller's map is unchanged, because the parameter is a value. The C# method cleared the caller's dictionary, because \`Dictionary\` is a class and the method received a reference to the same object. The fix is \`std::map<std::string, int>& counters\`. To prove it, write a test that fills a map, calls \`reset\`, and asserts \`counters.empty()\`. It fails before the fix and passes after it. A test that only checks that \`reset\` runs without error would pass both versions.`,
      },
    ],
    sources: [
      { title: 'cppreference: Reference declaration', url: 'https://en.cppreference.com/w/cpp/language/reference' },
      { title: 'cppreference: Copy constructors', url: 'https://en.cppreference.com/w/cpp/language/copy_constructor' },
      { title: 'cppreference: Placeholder type specifiers (auto)', url: 'https://en.cppreference.com/w/cpp/language/auto' },
    ],
  },
  'foundations-build': {
    minutes: 36,
    problem: `An agent adds a new function to a scanner library. Every file compiles, and yet the build fails with \`undefined reference to count_threats(...)\`.

How can a build fail after everything compiled? In C++, joining the pieces is a separate step that runs after every file has compiled. C# doesn't work this way. There, calling a method that doesn't exist is caught while compiling, because the C# compiler sees every method at once.

So the message doesn't mean the C++ syntax is wrong. It means the separately built pieces weren't joined correctly. To review build changes, you need to know which tool runs when, and which tool produced an error.`,
    sections: [
      {
        title: 'Three tools, in order',
        body: `A compiler translates source code into code a machine can run, but C# and C++ go about it differently. \`dotnet build\` compiles all of a project's \`.cs\` files together into one \`.dll\` or \`.exe\`. C++ compiles each \`.cpp\` file on its own, straight to machine code. **Machine code** is the instructions the processor executes. A separate tool then joins the pieces.

Building a C++ program runs three tools over your files, in this order. The step-through diagram after these sections shows the same pipeline, with a function named \`is_protected()\`.

1. The **preprocessor** handles lines that start with \`#\`. \`#include\` pastes a file's text in place. \`#define\` sets up a named text replacement, and that replacement is called a **macro**. \`#ifdef _WIN32\` keeps or removes code depending on the platform, which is how one codebase holds both Windows-only and Linux-only parts.

   What comes out is one \`.cpp\` file with every include pasted in. That's called a **translation unit**. It's bigger than you'd guess. A file that only includes \`<iostream>\` expands to about 43,000 lines with GCC 13.
2. The **compiler** turns one translation unit into one **object file**. On Linux and macOS that's a \`.o\` file, and on Windows it's a \`.obj\`. An object file holds machine code plus a table of names. Those names are the file's **symbols**: the functions and global variables it defines, and the ones it uses without defining.

   A **global variable** is a variable declared outside any function. Notice what the compiler never sees: the other \`.cpp\` files. To compile a call to a function, the function's declaration is all it needs.
3. The **linker** reads all the object files and libraries. A **library** is a packaged collection of compiled object files, such as the C++ standard library. The linker matches every used symbol to exactly one definition, and writes the executable or library.

Let's try it. Take \`scan.h\` and \`scan.cpp\` from the previous lesson, plus this \`main.cpp\`:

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

Can you see what's inside an object file? Yes. \`nm -C\` prints its symbol table. The \`-C\` turns the encoded names back into readable C++, and two sections below explain the encoding. \`| grep count_threats\` keeps only the output lines that contain \`count_threats\`. In the output, \`T\` means "defined here" and \`U\` means "used here, defined somewhere else":

\`\`\`text
$ nm -C scan.o | grep count_threats
0000000000000000 T count_threats(std::vector<...> const&)
$ nm -C main.o | grep count_threats
                 U count_threats(std::vector<...> const&)
\`\`\`

So \`scan.o\` defines \`count_threats\`, and \`main.o\` only uses it. Connecting the two is the linker's job.`,
      },
      {
        title: 'Declarations, definitions and "undefined reference"',
        body: `Think of a declaration as a promise that a definition exists somewhere. The compiler trusts the promise. The linker checks it.

So what happens if you leave \`scan.o\` out of the link step? The linker finds the \`U\` entry in \`main.o\`, and no matching \`T\` anywhere:

\`\`\`text
$ g++ main.o -o app
/usr/bin/ld: main.o: in function \`main':
main.cpp:(.text+0x6f): undefined reference to \`count_threats(std::vector<...> const&)'
collect2: error: ld returned 1 exit status
\`\`\`

Two names in that output are new. \`ld\` is the linker program that g++ runs for you, and \`collect2\` is the GCC helper that started it. MSVC reports the same problem as \`LNK2019: unresolved external symbol\`.

When you see "undefined reference", check these common causes:

- The \`.cpp\` file with the definition is not part of the build.
- A library is not linked to the target that uses it.
- The declaration and the definition have different parameter types. The next section shows why that matters.
- The function was declared and never written.`,
      },
      {
        title: 'Names, the One Definition Rule and `inline`',
        body: `Four ideas explain the remaining link errors. Let's take them one at a time.

1. **Name mangling.** C++ allows overloading. **Overloading** means two functions may share a name if their parameters differ. To keep them apart, the compiler encodes the parameter types into each symbol's name. This is called **name mangling**, and \`nm\` without \`-C\` shows the encoded names. Here is what GCC writes for one name with two parameter types:

| Declaration | Symbol in the object file |
|---|---|
| \`bool is_signed(const std::string& path)\` | \`_Z9is_signedRKNSt7__cxx1112basic_stringIcSt11char_traitsIcESaIcEEE\` |
| \`bool is_signed(std::string path)\` | \`_Z9is_signedNSt7__cxx1112basic_stringIcSt11char_traitsIcESaIcEEE\` |

\`_Z\` marks a mangled name. \`9is_signed\` is the 9-letter function name. The rest spells out the parameter type. The only difference between the two is \`RK\`, short for "reference to const".

2. **Why a signature mismatch fails only at the link.** Suppose the header declares the first version and the \`.cpp\` defines the second. Both files compile. But the caller's object file asks for the \`RK\` symbol, and the other object file defines only the second one. The linker matches exact names, so it reports "undefined reference".
3. **The One Definition Rule.** A normal function must be defined exactly once in the whole program. Break that, and the linker reports the opposite error, "multiple definition". MSVC calls it \`LNK2005\`. The usual cause is a function body in a header that two \`.cpp\` files include. You might expect \`#pragma once\` to prevent this. It doesn't. It stops a header from being pasted twice into one translation unit, but each \`.cpp\` file is compiled on its own and gets its own copy.
4. **\`inline\`.** Writing \`inline\` before such a function tells the compiler and linker that identical copies in several files are allowed and are the same function. So the linker keeps one.

**Try both errors yourself** in WSL. Use a folder with \`scan.h\` and \`scan.cpp\` from the previous lesson and \`main.cpp\` from above. The outputs below are from GCC 13, with long type names shortened to \`...\`.

1. **Undefined reference.** Compile both files, then link without \`scan.o\`:

\`\`\`bash
g++ -std=c++20 -c main.cpp -o main.o
g++ -std=c++20 -c scan.cpp -o scan.o
g++ main.o -o app            # scan.o left out on purpose
\`\`\`

The link fails with the \`undefined reference to count_threats(...)\` message from the previous section. Now run \`g++ main.o scan.o -o app\`: it links, and \`./app\` prints 2.

2. **Multiple definition.** Create \`verdict.h\`:

\`\`\`cpp
// verdict.h
#pragma once
#include <string>

bool is_threat(const std::string& v) { return v == "infected"; }   // a body in a header, no inline
\`\`\`

Add \`#include "verdict.h"\` under \`#include "scan.h"\` in both \`main.cpp\` and \`scan.cpp\`. Then build and link both object files:

\`\`\`bash
g++ -std=c++20 -c main.cpp -o main.o
g++ -std=c++20 -c scan.cpp -o scan.o
g++ main.o scan.o -o app
\`\`\`

\`\`\`text
/usr/bin/ld: scan.o: in function \`is_threat(std::__cxx11::basic_string<...> const&)':
scan.cpp:(.text+0x0): multiple definition of \`is_threat(std::__cxx11::basic_string<...> const&)'; main.o:main.cpp:(.text+0x0): first defined here
collect2: error: ld returned 1 exit status
\`\`\`

\`nm -C main.o scan.o | grep is_threat\` now shows a \`T\` for \`is_threat\` in both files. That's two definitions of one function.

3. **Fix it.** Change the line in \`verdict.h\` to \`inline bool is_threat(...)\`, run the three commands again, and \`./app\` prints 2.`,
      },
      {
        title: 'CMake: the build file you will actually read',
        body: `Nobody types g++ commands by hand on a large project. There are too many files, and too many platforms. **CMake** solves that. It reads a file called \`CMakeLists.txt\` and generates the real build files for each platform. On Linux those are Makefiles or Ninja files, the inputs for the \`make\` and Ninja build programs. On Windows they are Visual Studio projects. That's why many cross-platform C++ projects use it.

Each \`add_library\` or \`add_executable\` line creates a target. A **target** is a named thing to build, such as a library or a program.

\`\`\`cmake
cmake_minimum_required(VERSION 3.20)            # refuse CMake versions older than 3.20
project(scanner CXX)                            # a project named scanner, written in C++ (CXX)
set(CMAKE_CXX_STANDARD 20)                      # compile as C++20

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

Two details in that test. The braces in \`count_threats({"clean", "infected", "infected"})\` build a temporary \`std::vector<std::string>\` just for that call. And \`EXIT_SUCCESS\` (0) and \`EXIT_FAILURE\` (non-zero) are standard names for exit statuses, from \`<cstdlib>\`.

Three commands then configure, build and test:

\`\`\`bash
cmake -S . -B build                         # configure: generate build files in ./build
cmake --build build                          # compile and link every target
ctest --test-dir build --output-on-failure   # run the registered tests
\`\`\`

Real projects usually use a test framework instead of plain programs. A **test framework** is a library that provides ready-made checks and a test runner. GoogleTest is a common one. The shape stays the same: an executable target, a link to the library under test, and a registration step. With GoogleTest, that step is \`gtest_discover_tests\` instead of \`add_test\`.`,
      },
    ],
    example: {
      title: 'Add a test target and read the failure',
      steps: [
        `You want \`scan_test\` to build and run under \`ctest\`. You start from a \`CMakeLists.txt\` that already builds the \`scan\` library and \`app\`. You add \`enable_testing()\`, \`add_executable(scan_test scan_test.cpp)\` and \`add_test(NAME scan_test COMMAND scan_test)\`.`,
        `On the first attempt you forget \`target_link_libraries(scan_test PRIVATE scan)\`. \`scan_test.cpp\` still compiles, because it includes \`scan.h\` and so has the declaration. Then the link fails with \`undefined reference to count_threats(...)\`. That tells you where to look. It's a link error, so you check what is linked, not the C++ syntax.`,
        `The fix is the missing \`target_link_libraries\` line. Run \`cmake --build build\` and then \`ctest --test-dir build --output-on-failure\`. CTest prints \`100% tests passed, 0 tests failed out of 1\`.`,
        `Why not the close alternative, \`add_executable(scan_test scan_test.cpp scan.cpp)\`? It links. But it compiles \`scan.cpp\` a second time inside the test, so the test checks a separate copy of the code. That copy can drift from the library the app ships, for example when the library later gets different compile flags. Linking the \`scan\` target means you test what you ship.`,
      ],
      result: `The test target builds, links against the same \`scan\` library as the app, and CTest reports one passing test. Notice where the fix went: the "undefined reference" was fixed in the build file, without touching any C++.`,
    },
    agentMistake: `Here's what an agent may do when it sees "undefined reference" in a test build. It "fixes" it in C++:

\`\`\`cpp
// scan_test.cpp, added by the agent to make the link succeed
#include <string>
#include <vector>

int count_threats(const std::vector<std::string>&) { return 2; }
\`\`\`

The link now succeeds, and the test passes. But what is the test checking? This stub. A **stub** is a fake function that returns a fixed value. The real \`count_threats\` never runs.

A second version of the same mistake is moving a function body into a header without \`inline\`. That fixes one link error, and causes "multiple definition" as soon as a second \`.cpp\` file includes the header.

How to catch it in review:

- A link error is normally fixed in the build: a missing source file, a missing \`target_link_libraries\`, or a signature mismatch. Be suspicious when the diff adds function bodies instead.
- A test file should never define a production function.
- Ask the agent to quote the exact linker message, and to say which target was missing which symbol.`,
    verify: `To see what CMake really runs, including every flag:

\`\`\`bash
cmake --build build --verbose
\`\`\`

To check whether a library defines a symbol (\`T\`) or only uses it (\`U\`), run \`nm\` on the library file. Here that file is \`libscan.a\`, which CMake built for the \`scan\` target. It's an archive of the target's object files:

\`\`\`bash
nm -C build/libscan.a | grep count_threats
\`\`\`

On Windows with MSVC, \`dumpbin /symbols\` on an \`.obj\` file gives similar information.

Finally, prove the new test target is real by breaking it on purpose. Change the expected value in \`scan_test.cpp\` to 3. Confirm that \`ctest --test-dir build --output-on-failure\` reports a failure with your \`FAIL\` message. Then change it back.`,
    misconception: {
      claim: `Including \`scan.h\` makes \`count_threats\` available, the way a \`using\` line at the top of a C# file makes a library available.`,
      correction: `Not quite. \`#include\` only pastes the declaration, which is enough for the compiler. The definition lives in \`scan.cpp\`. It reaches the program only if \`scan.cpp\` is compiled and its object file or library is linked. That takes either a \`.cpp\` file in the build or a \`target_link_libraries\` line. A C++ \`#include\` never adds a \`.cpp\` file to the build.

The C# side of the comparison is off too. A C# \`using\` line doesn't add a library either. It only shortens names. The library comes from a reference in the project file, and that reference plays the part of the C++ link step.`,
    },
    recap: [
      `The preprocessor pastes and selects text. The compiler turns each \`.cpp\` into an object file, on its own. The linker joins them and matches every used symbol to one definition.`,
      `"Undefined reference" means a symbol was declared and used, but no linked file defines it. Fix the build or the signature, never with a stub.`,
      `Symbol names include the parameter types, which is name mangling. A function may be defined only once, which is the One Definition Rule. So a function body in a header needs \`inline\`, or two \`.cpp\` files that include it cause "multiple definition".`,
      `A CMake test target needs \`add_executable\`, \`target_link_libraries\` to the real library, and \`add_test\`.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Which step reports \`undefined reference\`, and what does it mean?`,
        answer: `The linker does. It means some object file uses a symbol, but none of the object files or libraries being linked defines it. Don't blame the compiler here. The compiler only needs a declaration. When the declaration is missing, it reports a different error, such as "'count_threats' was not declared in this scope".`,
      },
      {
        kind: 'scenario',
        question: `A header declares \`bool is_signed(const std::string& path);\`, and the \`.cpp\` defines \`bool is_signed(std::string path) { ... }\`. Both files compile. What happens at the link step, and why?`,
        answer: `The link fails with "undefined reference to is_signed(... const&)", which GCC prints with the full type names. Because of overloading, the parameter types are part of the symbol. So the by-value definition is a different function, and the by-reference declaration has no definition. Fix it by making the two signatures match. It's tempting to think the compiler converts one into the other. It can convert an argument, but only on the line that makes the call, and only to fit a declaration it can see. The linker never converts anything. It matches symbol names exactly.`,
      },
      {
        kind: 'transfer',
        question: `An SDK header has \`#ifdef _WIN32 ... #else ... #endif\` around two versions of a function. An agent's change compiles, links and passes tests on Linux CI. Why could the Windows build still fail, and what catches it?`,
        answer: `The preprocessor removed the Windows branch before the Linux compiler ever saw it. So that code was never compiled, linked or tested. Only a build on Windows checks it, which means the fix is a CI job for each platform. The nearest wrong belief is "if it compiles on one platform, it compiles on all". With the preprocessor, each platform compiles different text.`,
      },
    ],
    sources: [
      { title: 'cppreference: Phases of translation', url: 'https://en.cppreference.com/w/cpp/language/translation_phases' },
      { title: 'cppreference: Definitions and the One Definition Rule', url: 'https://en.cppreference.com/w/cpp/language/definition' },
      { title: 'CMake: add_test', url: 'https://cmake.org/cmake/help/latest/command/add_test.html' },
    ],
  },
  'foundations-debugging': {
    minutes: 33,
    problem: `A test in the scanner suite dies with \`Segmentation fault\`, and no other message. Within a minute, an agent proposes a fix: wrap the loop in \`try\`/\`catch\` and add a null check. The test goes green.

But nobody knows which line crashed, or why a null pointer was there. On a security SDK, a crash you hide is often an input-handling bug you keep. So before you accept a fix, you find the faulting line yourself. This lesson shows you how.`,
    sections: [
      {
        title: 'What a crash really is',
        body: `Let's start with what the operating system sees. A running program may only touch memory the operating system has given it. If it touches anything else, the operating system stops it. An **address** is the number of a byte in memory. The bad access might be to address 0, or to memory the program handed back to the operating system.

Freed heap memory usually isn't handed back to the operating system right away. It stays with the program, which is why a use-after-free often doesn't crash. The memory lessons show this.

Each system has its own name for this crash:

- On Linux and macOS it's a **segmentation fault**.
- On Windows it's an **access violation**, with exception code \`0xC0000005\`.

On Linux, the operating system stops the process by sending it a signal. A **signal** is a notification from the operating system to a process, and this one is named \`SIGSEGV\`. In a Linux shell, the exit status is then 139, which is 128 plus signal number 11.

So how is this different from C#? In C#, reading \`engine.Version\` when \`engine\` is null throws a \`NullReferenceException\`. That's an error object a \`catch\` block can handle. It also comes with a stack trace. A **stack trace** is the list of method calls that led to the error, and the next section reads one.

C++ works differently, and you need two terms to see why. A **pointer** is a variable that holds the memory address of an object. The pointers lesson covers them in full. \`nullptr\` is a pointer that points to nothing, C++'s version of \`null\`.

Following a pointer to the object it points at is called **dereferencing** it. You write it as \`*p\` or \`p->x\`.

In standard C++, dereferencing a null pointer is undefined behavior, not an exception. A C++ \`catch\` only receives objects thrown with \`throw\`. \`catch (...)\`, written with three real dots, is C++ for "catch anything that was thrown", like a bare \`catch\` in C#. But a null dereference throws nothing, so even \`catch (...)\` never runs. It can't catch a segmentation fault. You also get no stack trace, unless a tool prints one. MSVC has a non-standard compiler option that changes this on Windows, but don't rely on it.

Here is a crash to investigate. Each \`Engine*\` in the list is a pointer to an \`Engine\`. It should point to a loaded engine, and \`nullptr\` stands for one that failed to load. In the loop, \`const Engine* e\` is a pointer through which the \`Engine\` can only be read, not changed:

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
        body: `A stack trace lists the function calls that were active when the program stopped. Each entry is called a **frame**, and the debugger gdb, which the next section introduces, calls the whole list a **backtrace**. Frame \`#0\` is the innermost call, where execution stopped. Frame \`#1\` is the function that called it, and so on down to \`main\`. A C# stack trace uses the same order, with the method where the error happened first and \`Main\` last.

So how do you get one from a C++ crash? Build the same file with \`-fsanitize=address\`, and the crash prints a trace. The paths are shortened here:

\`\`\`text
==753720==ERROR: AddressSanitizer: SEGV on unknown address 0x000000000020 ...
==753720==The signal is caused by a READ memory access.
==753720==Hint: address points to the zero page.
    #0 ... in total_version(std::vector<Engine*> const&) crash.cpp:10
    #1 ... in main crash.cpp:18
\`\`\`

Here's how to read it:

- Start at \`#0\` and move down to the first frame in your own code. Frames inside \`std::\` or the C library are rarely the cause.
- A tiny address such as \`0x20\` usually means "null pointer plus a field offset". Here's why. \`0x20\` is 32. In GCC's library a \`std::string\` takes 32 bytes, so \`version\` sits 32 bytes into \`Engine\`. And \`e->version\` with \`e == nullptr\` reads address 32.
- File names and line numbers appear only with \`-g\`. While debugging, build with \`-O0\`, which turns optimization off, because optimization can remove or merge variables.

That last point is why projects usually keep two builds. A **Debug** build uses \`-O0 -g\`, for this kind of work. A **Release** build uses \`-O2\`, and it's the optimized program that ships. Optimization can also change what undefined behavior does, so some bugs appear only in Release. The undefined behavior lesson shows why.`,
      },
      {
        title: 'A debugger: breakpoints and variables',
        body: `An ASan trace tells you where the program stopped. A debugger lets you look around. A **debugger** runs your program under its control, so you can stop it and look inside. A **breakpoint** is a line where the debugger pauses before running it. In WSL the debugger is **gdb**:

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

Read that session from the top. \`run\` starts the program, and it stops on the crash at line 10. \`bt\` prints the backtrace. \`print e\` shows that \`e\` is \`0x0\`, a null pointer, and \`print *e\` confirms there's nothing to read there. Then \`frame 1\` moves up to \`main\`, the caller, and \`print engines\` shows the whole list, with the null in second place.

The \`print engines\` output relies on the standard library's gdb printers, which a normal Ubuntu install loads automatically. Addresses differ from run to run.

If you've used Visual Studio's debugger for C#, you already know these moves. Its column below works the same way for C# and C++ projects:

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

gdb can also run without any interaction and just print the trace. That matters for agent work, because an agent or a CI job can then attach the trace to a bug report:

\`\`\`bash
gdb -batch -ex run -ex bt --args ./crash
\`\`\`

\`-batch\` runs gdb without waiting for you to type, and quits at the end. Each \`-ex\` runs one gdb command, here \`run\` and then \`bt\`. \`--args\` says the rest of the line is the program to run.`,
      },
    ],
    example: {
      title: 'From crash to fix, in order',
      steps: [
        `Reproduce it first. Build with \`-g -O0\` and run. The program exits with status 139 and prints nothing. It crashes on every run, so a debugger will show it.`,
        `Find the line. \`gdb -batch -ex run -ex bt --args ./crash\` stops at \`crash.cpp:10\`, which is \`sum += e->version;\`. Then \`print e\` shows \`0x0\`. So the faulting line is 10, and \`e\` is null there.`,
        `Now find where the bad value came from. \`frame 1\` moves to \`main\`, and \`print engines\` shows that the second element is \`0x0\`. It was put there on line 17, for an engine that failed to load. That leads to the real decision: what should a scan do when an engine fails to load? Here, the loader should report the failure and leave that engine out of the list. Then \`total_version\` only ever sees loaded engines.`,
        `Lock it in with a test first. A test that builds the list after a failed load crashes before the fix and passes after it. Why not the close alternative, adding \`if (!e) continue;\` inside \`total_version\` and stopping there? The crash goes away, but a failed engine load is now silent, and the total is quietly wrong. A null check is fine as extra defense, but only after you know why the null exists.`,
      ],
      result: `You can now say four things:

- which line crashed: \`crash.cpp:10\`;
- which value was wrong: \`e == nullptr\`;
- where it came from: an engine that failed to load;
- which test proves the fix.

That's the standard to hold an agent's crash fix to.`,
    },
    agentMistake: `Here's the agent's fix for the crash:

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

It doesn't work. Why not? A null dereference is undefined behavior, not a thrown C++ exception. So \`catch (...)\` never runs, and the program still crashes.

Then it gets worse. Suppose the agent also adds \`if (e)\` to make the test pass. Now the \`try\`/\`catch\` is dead code. **Dead code** is code that can never run. And the failed engine load is hidden.

How to catch it in review:

- Ask "which line crashed, and what was the bad value?" A crash fix with no stack trace and no reproducing test is a guess.
- Treat \`try\`/\`catch\` added around pointer code as a red flag.
- Ask for a regression test. A **regression test** reproduces this bug, so it can't come back unnoticed. It should be committed first, failing, and then the fix that makes it pass.`,
    verify: `1. Reproduce with a debug build: \`g++ -std=c++20 -g -O0 crash.cpp -o crash && ./crash; echo $?\`. A status of 139 means SIGSEGV.
2. Get the trace without an interactive session: \`gdb -batch -ex run -ex bt --args ./crash\`. On Windows, open the project in Visual Studio and press F5. When it stops on the access violation, read the Call Stack window.
3. Or let ASan print the trace: rebuild with \`-fsanitize=address\` and run.
4. Write the regression test and watch it fail on the old code. Apply the fix, and watch it pass. Run it under ASan as well.`,
    misconception: {
      claim: `Frame \`#0\` of the stack trace is where the bug is, so the fix goes on that line.`,
      correction: `Frame \`#0\` is where the bad access happened. The bug is often earlier, where the bad value was created. In this lesson the crash is on line 10, but the null pointer was put into the list on line 17. So before you decide where to fix, use \`frame\` and \`print\` to walk back to where the value came from.`,
    },
    recap: [
      `A segmentation fault or access violation is the operating system stopping an invalid memory access. In standard C++ it is not an exception, and \`try\`/\`catch\` doesn't catch it.`,
      `Read a stack trace from \`#0\` down to the first frame in your own code. A tiny address usually means a null pointer plus a field offset.`,
      `A good crash fix names the line, the bad value and where the value came from. It comes with a regression test that failed first.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Why doesn't wrapping code in \`try { ... } catch (...) {}\` stop a null-pointer crash in standard C++?`,
        answer: `Because \`catch\` only receives objects thrown with \`throw\`. Dereferencing a null pointer is undefined behavior. On Linux the operating system ends the process with SIGSEGV, which is a signal, not a C++ exception. If you expected \`catch\` to work, that idea comes from C#, where a null access throws a \`NullReferenceException\` that you can catch.`,
      },
      {
        kind: 'scenario',
        question: `ASan reports \`SEGV on unknown address 0x000000000008\`. Frame \`#0\` is in \`Report::summary()\`, the \`summary\` member function of class \`Report\`. Frame \`#1\` is in \`Scanner::finish()\`. What is your first hypothesis, and what do you do next?`,
        answer: `The address is 8, so the likely cause is a null pointer plus a field offset. \`summary()\` was probably called through a null \`Report*\` and read a member 8 bytes into the object. Go to frame \`#1\`, find the pointer that \`finish()\` used to call \`summary()\`, and print it. Then ask why it was null. Don't start by rewriting \`summary()\`. The crash line is there, but the bad value came from the caller.`,
      },
      {
        kind: 'transfer',
        question: `A crash happens only in the Release build (\`-O2\`), never in Debug. The stack trace shows \`<optimized out>\` for most variables. What do you do?`,
        answer: `Build with optimization and debug information together, so you keep line numbers. That's \`-O2 -g\`, or CMake's \`RelWithDebInfo\` configuration. Then run the tests under ASan and UBSan. A crash that appears only with optimization is often undefined behavior that the optimizer turned into a different result. The nearest wrong answers are to ship with \`-O0\` or to blame the compiler. Both hide the bug instead of finding it.`,
      },
    ],
    sources: [
      { title: 'GDB documentation', url: 'https://sourceware.org/gdb/documentation/' },
      { title: 'Microsoft Learn: Use breakpoints in the Visual Studio debugger', url: 'https://learn.microsoft.com/en-us/visualstudio/debugger/using-breakpoints' },
      { title: 'Clang: AddressSanitizer', url: 'https://clang.llvm.org/docs/AddressSanitizer.html' },
    ],
  },
  'memory-lifetime': {
    minutes: 34,
    problem: `Here's a bug that ships more often than you'd think. An agent adds a small helper to the SDK. It builds a label like "engine-definitions-v7" in a \`std::string\`, then hands back \`label.c_str()\`, a pointer to where the label's characters sit in memory.

Every test passes on the agent's machine. Then a customer's app starts printing garbage labels, and every so often it crashes.

So what went wrong? The string lived inside the helper. When the helper returned, C++ destroyed the string and gave its memory back. The pointer never found out. It still held the old address, so whoever read it was reading memory that now belonged to something else.

If you've written some C#, this sounds impossible, and in C# it is: the garbage collector keeps a string alive as long as anything still points to it. C++ has no garbage collector. An object dies at a moment the language decides, whether or not someone still has its address. This lesson is about that moment.`,
    sections: [
      {
        title: 'The stack: objects that die at the closing brace',
        body: `Let's start with where local variables live. When a function is called, it gets a stack frame. A **stack frame** is the block of memory a function call uses for its local variables.

Think of a stack of plates. The frame is pushed on top when the call starts, and popped off when the function returns. The next call reuses that same memory. Here's where the analogy stops working: popping a frame doesn't clear it. The old bytes stay there until the next call writes over them, and the last section shows why that matters. The step-through diagram after these sections shows frames being pushed and popped.

Now three words about time:

- A **scope** is the region between a \`{\` and its matching \`}\`.
- An object's **lifetime** is the time during which it exists and may be used.
- A **constructor** is the special member function, named after the class, that sets up a new object.

A local variable's lifetime starts when its constructor finishes. It ends at the closing brace of its scope, where its destructor runs. A **destructor** is the cleanup function, like \`~Tracer()\` below. Locals are destroyed in the reverse order of their creation.

The code below also uses a few things you haven't seen yet:

- A **pointer** is a variable that holds a memory address. An address is the number of a location in memory, and the pointers lesson covers pointers in full.
- \`const char*\` is a pointer to the first character of C-style text. **C-style text** is characters in a row, ended by a zero byte.
- \`: name(n)\` sets the member \`name\` before the constructor body runs.
- \`Tracer a("a");\` creates a local \`Tracer\` named \`a\`, passing \`"a"\` to its constructor.
- \`new\` creates an object on the heap and gives back a pointer to it. \`delete\` destroys that object. The heap is memory the program requests while it runs, and the next section explains it.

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

Look at the order. \`b\` dies at its own inner closing brace, before \`heap\` is even made. \`a\` dies last, at the end of \`f\`.

So here's the C++ rule. A local object lives inside the stack frame itself. Its destructor runs at the closing brace, as the output shows. And it dies on schedule even if a pointer to it still exists somewhere.

C# is different. A C# class object lives on a heap managed by the garbage collector, and a local variable only holds a reference to it. The **garbage collector** frees an object only after nothing refers to it any more. In C#, \`~Tracer()\` would declare a finalizer. A **finalizer** is cleanup that the garbage collector runs at a time you don't choose.`,
      },
      {
        title: 'The heap, and who destroys what',
        body: `The stack handles locals. But what about an object that has to outlive the function that made it? That's what the heap is for. The **heap** is memory you request while the program runs. The C++ standard calls it the **free store**.

- \`new\` allocates memory and constructs an object in it.
- \`delete\` runs the destructor and frees the memory.

A heap object ignores scopes. It lives until something deletes it. Standard containers such as \`std::vector\` and \`std::string\` keep their contents on the heap, and delete them in their own destructors.

That gives us a word the rest of this module leans on. The object or code responsible for deleting a heap object is its **owner**, and we say it **owns** that object. A vector owns the heap block that holds its elements, so its destructor deletes that block. With a plain \`new\`, nothing does that for you. The code holding the pointer is the owner, and it has to call \`delete\` itself.

Most objects you'll meet are one of three kinds, depending on when they're created and destroyed:

| Kind | Example | Created | Destroyed |
|---|---|---|---|
| Automatic (stack) | \`int n = 0;\` in a function | When the line runs | At the closing \`}\` of its scope |
| Dynamic (heap) | \`new Engine\` | When \`new\` runs | When \`delete\` runs, or when the object that owns it is destroyed |
| Static | A global, or a \`static\` local | Before \`main\`, or on first use for a \`static\` local | After \`main\` returns |

The last row needs two words. A **global** is a variable declared outside any function. A **\`static\` local** is a local variable declared with the keyword \`static\`. It is created once and kept until the program ends, instead of being destroyed at its closing brace.

A common pattern mixes the first two rows, and it's where leaks come from. The pointer \`h\` above lives on the stack, and the object it points to lives on the heap. When \`h\` goes out of scope, only the pointer disappears. If nobody called \`delete\`, the heap object is leaked. A **leaked** object stays allocated, with nothing pointing to it, until the process ends. The RAII lesson shows how to make that impossible.`,
      },
      {
        title: 'Dangling pointers and references',
        body: `Now we can name the bug from the opening problem. A **dangling** pointer or reference refers to an object whose lifetime has ended. Using one is undefined behavior. It may crash, may print garbage, or may appear to work.

Why would it ever appear to work? Because destroying an object doesn't wipe its memory, just as popping a stack frame doesn't clear it. The old bytes stay there until something reuses them. That's what makes these bugs so sneaky.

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

\`-Wall\` is the option that turns on most warnings, and GCC prints this one even without it. But it's only a warning, and the program still builds. In a GCC 13 build, the function then returned a null pointer instead of the old address, so the first use crashed. Another compiler may return the stale address and seem to work.

The case from the opening problem gets no warning at all. It uses one new function: \`std::strlen\` counts the characters of C-style text, up to the zero byte that ends it.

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

The three parts of the report tell the whole story:

1. The bad read happens in \`strlen\`, called from \`main\` at line 12.
2. The free happened at line 8, the closing brace of \`engine_label\`.
3. The memory was allocated inside \`engine_label\`.

Why was the buffer on the heap at all? A \`std::string\` keeps a small buffer inside itself for short text, which holds about 15 to 22 characters depending on the library. This label is longer than that, so it went to the heap. A shorter label would live inside the \`std::string\` object on the stack. Then ASan would report \`stack-use-after-return\` instead, when that check is on.

So what's the fix? Return an object that owns its data. \`std::string engine_label(int id)\` returns the string itself. Isn't that a slow copy? Usually not. The compiler usually builds the string directly in the caller, or moves it there. To **move** a string means handing over its heap buffer instead of copying its characters. The move lesson explains how. For now, the point is that this is cheap.`,
      },
    ],
    example: {
      title: 'Fix the label helper',
      steps: [
        `Start with the input. \`engine_label(7)\` returns \`label.c_str()\`, and a test checks \`std::strlen(engine_label(7)) == 21\`. In a plain build, the result depends on what reused the freed memory. One run printed 5. On another machine it could print 21, and the test would pass.`,
        `Run the same test built with \`-fsanitize=address\`. ASan reports \`heap-use-after-free\` and gives three locations: the read in \`main\`, the free at the closing brace of \`engine_label\` (line 8), and the allocation inside \`engine_label\`. That gives you the decision. The pointer outlives its owner, so the function must return the owner instead of a pointer into it.`,
        `Change the return type to \`std::string\`, and the call site to \`std::string name = engine_label(7);\`. Now the caller's \`name\` owns its own characters. ASan is silent, and the length is 21 on every run.`,
        `What about the close alternative? You could keep \`const char*\` and make the local \`static std::string label;\`. The pointer stays valid, because a \`static\` local lives until the program exits. But every call overwrites the same string, so a second call changes the text the first caller is still holding.

It's worse with threads. A **thread** is a sequence of instructions that runs at the same time as others inside one program, sharing its memory. If two threads call the helper at once, both write the same string together. Two threads using the same memory at the same time, with at least one of them writing and nothing making them take turns, is a **data race**, and it's undefined behavior. Here both threads write. An SDK whose functions may be called from several threads can't accept that.`,
      ],
      result: `Returning \`std::string\` gives the caller its own object, so no pointer outlives its owner. The test is now stable, and ASan confirms there's no use-after-free.

What if the interface must stay C-compatible? A **C-style interface** is a set of functions that use only plain C types, so that programs written in C and other languages can call them. There, the usual pattern is for the caller to pass in a buffer and its size, and for the function to copy the text into it.`,
    },
    agentMistake: `Agents like \`std::string_view\` because it's fast. A **string_view** is a non-owning view of characters that belong to someone else. It holds only a pointer and a length. So returning one that points into a local is the same bug as \`c_str()\`:

\`\`\`cpp
#include <string>
#include <string_view>

struct Engine { std::string vendor; std::string product; };

std::string_view display_name(const Engine& e) {
    std::string name = e.vendor + "/" + e.product;   // a local string
    return name;                                      // a view of the local's characters
}
\`\`\`

It compiles, and many compilers don't warn. So how do you catch it? With a review rule, which needs two more words. An **iterator** is an object that marks a position inside a container such as a vector. A \`std::span\` is a view of an array, the array cousin of \`string_view\`.

Now the rule. For every function that returns a pointer, a reference, a \`string_view\`, a \`std::span\` or an iterator, ask two questions. Who owns the thing it points to? And does that owner outlive the caller's use? A local variable never does. The fix here is to return \`std::string\`.`,
    verify: `Build the test with ASan, in WSL or Compiler Explorer:

\`\`\`bash
g++ -std=c++20 -g -O1 -fsanitize=address -fno-omit-frame-pointer label_test.cpp -o label_test
./label_test
\`\`\`

Then read what it tells you:

- A pointer into freed heap memory gives \`heap-use-after-free\`, with three stack traces: the bad access, where the memory was freed, and where it was allocated. Each stack trace is the list of function calls active at that moment.
- A pointer into a finished stack frame gives \`stack-use-after-return\`. Recent Linux toolchains check this by default, and g++ 13 on Ubuntu 24.04 did. If your version doesn't report it, run \`ASAN_OPTIONS=detect_stack_use_after_return=1 ./label_test\`.
- Read compiler warnings too. GCC flags the simple \`return &local;\` case at compile time, and \`-Wall\` adds many more useful warnings.`,
    misconception: {
      claim: `A pointer keeps its object alive, the way a reference does in C#.`,
      correction: `It's an easy belief to bring over from C#, and it's wrong. Raw pointers, references, \`c_str()\` results and \`string_view\`s don't own anything. The object dies by its own rule: at the end of its scope if it's a local, or at \`delete\` if it's on the heap. After that, every pointer to it dangles.

Only owning types decide when memory is freed. \`std::string\`, \`std::vector\` and the smart pointers in the RAII lesson are owning types. A C# reference keeps its object alive only because the garbage collector checks for references before it frees anything. C++ has no garbage collector.`,
    },
    recap: [
      `A local lives in its function's stack frame and is destroyed at its closing brace, in reverse order of creation. A heap object lives until something deletes it.`,
      `A pointer, reference, \`c_str()\` or \`string_view\` doesn't keep anything alive. Returning one that points into a local creates a dangling pointer.`,
      `Return owning values such as \`std::string\`, and run tests under ASan to catch use-after-free and use-after-return.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `In \`void f() { Tracer a("a"); Tracer b("b"); }\`, in what order are \`a\` and \`b\` destroyed?`,
        answer: `\`b\` first, then \`a\`. Locals are destroyed at the closing brace in the reverse order of creation. That way later objects, which may depend on earlier ones, go first. It's tempting to say creation order, but it's the reverse. Another wrong idea, from C#, is "whenever the garbage collector runs". That's when a C# finalizer would run. C++ has no garbage collector, and the moment is fixed.`,
      },
      {
        kind: 'scenario',
        question: `An agent writes \`const std::vector<int>& load_ids() { std::vector<int> ids = read_ids(); return ids; }\` "to avoid a copy". It compiles with one warning, and the agent says the tests passed on its machine. Do you approve it?`,
        answer: `No. It returns a reference to \`ids\`, which is destroyed when \`load_ids\` returns. So every caller gets a dangling reference. GCC warns "reference to local variable 'ids' returned".

What happens at run time depends on the build. In a GCC 13 build the function returned address 0 instead, and the first use crashed. Another build may read the old bytes, which are still there, and pass by luck.

Return \`std::vector<int>\` by value. That doesn't copy the elements, because the compiler either builds the result directly in the caller or moves it. The nearest wrong fix is \`static std::vector<int> ids\`, which makes every caller share one vector.`,
      },
      {
        kind: 'transfer',
        question: `An SDK function starts a background task on another thread, which keeps running at the same time as the rest of the program. It passes the task \`&cfg\`, a pointer to its local \`Config cfg\`, and returns immediately. Later the task reads the config. What can go wrong, and how do you fix it?`,
        answer: `\`cfg\` lives in the stack frame of the function that started the task. That frame is popped when the function returns. So the task later reads through a dangling pointer, and the memory may already belong to another call. The fix is to give the task its own copy of the \`Config\`, passed by value, so the task owns what it reads. Don't be reassured by "it works in my tests". That usually means the task happened to run before the function returned.`,
      },
    ],
    sources: [
      { title: 'cppreference: Object lifetime', url: 'https://en.cppreference.com/w/cpp/language/lifetime' },
      { title: 'cppreference: Storage duration', url: 'https://en.cppreference.com/w/cpp/language/storage_duration' },
      { title: 'Clang: AddressSanitizer', url: 'https://clang.llvm.org/docs/AddressSanitizer.html' },
    ],
  },
  'memory-references': {
    minutes: 41,
    problem: `An agent's change to a signature-matching loop makes a scan of 100,000 files noticeably slower. The diff looks harmless. A parameter changed from \`const Rule&\` to \`Rule\`, and a loop from \`const auto&\` to \`auto\`.

Why would that matter? In C++, it copies every rule, with all its strings and arrays, on every call. In C#, with \`Rule\` as a class, the same change would cost nothing, because passing a class object only copies a reference to it.

Choosing how to pass and return values is one of the most common C++ review comments. By the end of this lesson you'll know which form to ask for, and how to prove the cost.`,
    sections: [
      {
        title: 'Pointers and references, starting from memory',
        body: `Pointers and references both let you refer to an object without copying it. Neither one owns the object. Most C# code never uses pointers, so let's start from memory itself.

While a program runs, its memory is one long row of bytes. Every byte has a number called its **address**. A variable occupies some of those bytes. An \`int\` takes 4 bytes, so \`int a = 1;\` sits in 4 bytes somewhere, and the address of the first of them is the address of \`a\`. You never pick addresses yourself. The system chooses them, and they change from run to run.

Now the two ways to refer to \`a\`.

A **pointer** is a variable whose value is an address. You write its type as \`T*\`, read "pointer to T". \`&a\` gives the address of \`a\`, so \`int* p = &a;\` stores that address in \`p\`.

Following a pointer to the object at that address is called **dereferencing**. You write it \`*p\`, or \`p->member\` to reach a member of a class. A pointer can hold \`nullptr\`, which means "points to nothing". It can also be changed to point somewhere else. And a pointer is itself a variable with its own bytes: 8 of them on a 64-bit system.

A **reference** is another name for an existing object. You write its type as \`T&\`. It must be attached when it is declared. It can't be null in a correct program, and it can't be re-attached. Assigning to a reference assigns to the object it names.

Picture it with made-up addresses, for illustration only:

\`\`\`text
address 1000:  a = 1       (4 bytes)
address 1004:  b = 2       (4 bytes)
address 1008:  p = 1000    (8 bytes: p holds the address of a)
\`\`\`

So \`*p = 10\` means "go to address 1000 and store 10 there", and \`a\` becomes 10. But \`p = &b\` changes \`p\` itself to hold 1004, and \`a\` isn't touched.

What if \`p\` is \`nullptr\` and you dereference it? That's undefined behavior. **Undefined behavior** means the language makes no promise about what happens. In practice it's usually a crash, with no error object to catch.

How does all this relate to C#?

- A C# class variable holds a reference, which is close to an address under the hood. But C# hides the number. C# also has a garbage collector. That's the part of .NET that frees unused objects, and it keeps each object alive while any reference to it exists. A C++ pointer does none of that protecting.
- C# allows real pointers only in code marked \`unsafe\`, which a project has to switch on. So most C# code never uses them.
- A C++ reference works like a C# \`ref\` parameter, which lets a method change the caller's own variable. \`void bump(int& n)\` in C++ and \`void Bump(ref int n)\` in C# both change the caller's \`int\`.
- Following a null reference in C# stops with a \`NullReferenceException\`, an error a \`catch\` block can handle. Following \`nullptr\` in C++ gives no such error.

Here it all is in one program:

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

Watch the line \`r = b;\`. It doesn't make \`r\` name \`b\`. It copies \`b\`'s value into \`a\`, because \`r\` still names \`a\`. That's why \`a\` prints 20: it got \`b\`'s value, which \`*p = 20\` set earlier.

So when do you use which? Use a reference when there is always an object. Use a pointer when "no object" is a valid answer, and check it for \`nullptr\` before using it.`,
      },
      {
        title: '`const`: a promise the compiler enforces',
        body: `\`const\` marks something as read-only. Why bother? Because the compiler then rejects code that breaks the promise, so a reader can trust it. You'll see two forms all the time:

- \`const T&\` is a read-only reference. The function can look at the caller's object but can't change it. It can also be attached to a temporary. Attaching a reference to an object is called **binding** it, and the last section uses that word a lot. A **temporary** is an unnamed object that lives until the end of the statement, such as the result of \`std::string("x")\`.
- A **const member function** has \`const\` after its parameter list, as in \`std::size_t size() const\`. It promises not to change the object's members. Through a \`const T&\`, you can only call const member functions.

That second rule catches people out. Here's a getter that forgot its \`const\`:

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

The message is dense, so let's unpack it. \`this\` is the hidden pointer to the object a member function is called on. \`const\` is a type qualifier. A **qualifier** is a word that adds a rule to a type. So the message says the call would throw away the \`const\` promise.

The fix is one word on the getter: \`const std::string& name() const { return name_; }\`. This getter returns a reference to a member. That's cheap, and safe as long as the caller doesn't keep the reference after the \`Engine\` is destroyed.`,
      },
      {
        title: 'How to pass, and how to see the cost',
        body: `So how should a function take its parameters? The whole decision fits in one table:

| You want to | Write | Example |
|---|---|---|
| Read a small, cheap-to-copy value | By value, \`T\` | \`int\`, \`double\`, \`bool\`, a pointer, \`std::string_view\` |
| Read a large object | \`const T&\` | \`const std::string&\`, \`const std::vector<Rule>&\` |
| Change the caller's object | \`T&\` | \`void normalize(std::string& path)\` |
| Accept "maybe no object" | \`T*\`, checked for null | \`void scan(const Options* opts)\` |
| Keep or consume the argument | By value, then \`std::move\` it into place, or \`T&&\` | \`void set_name(std::string n) { name_ = std::move(n); }\` |

What counts as small? The C++ Core Guidelines describe "cheap to copy" as about two or three machine words, such as a few pointers or numbers. A **machine word** is 8 bytes on a 64-bit CPU.

The last row needs one idea from the move lesson. **Moving** a string or vector hands its heap buffer to the new object instead of copying the contents. That costs only a few pointer copies. Here's how it plays out for \`set_name\`:

- A temporary argument, as in \`set_name(path + ".bak")\`, goes into the parameter \`n\` without a copy. It is moved, or built there directly.
- A named argument, as in \`set_name(path)\`, is copied into \`n\`, because the caller still has \`path\` and may use it again.
- Either way, \`name_ = std::move(n);\` then moves \`n\` into the member. \`std::move(n)\` allows a move from a named variable \`n\` that you no longer need.
- So \`set_name\` costs one move for a temporary argument, and one copy plus one move for a named one.

The row's other option, \`T&&\`, is an rvalue reference, and the last section of this lesson explains it. The copy and move lesson then shows how a class implements a move.

The same choice applies to range-for loops:

- \`for (auto r : rules)\` copies each element.
- \`for (const auto& r : rules)\` reads each element in place.
- \`for (auto& r : rules)\` lets you change it.

Don't guess at copies, though. Count them. The **copy constructor** is the function that runs when an object is copied, so a test type can increment a counter there. Two more details in the code below. \`static inline int copies\` is one counter shared by all \`Rule\` objects, which code reaches through the type name as \`Rule::copies\`. And \`std::string::npos\` is what \`find\` returns when it finds nothing.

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

Where do 6 copies come from? The slow version makes two copies per rule, one for the loop variable and one for the parameter. Three rules, two copies each.`,
      },
      {
        title: '`&&`: lvalues, rvalues and `std::move`',
        body: `Why would anyone need a third kind of reference? Because sometimes an object is about to disappear, and copying it would be a waste. To see when, you need to know that every C++ expression is, in simplified terms, one of two kinds:

- An **lvalue** has a name or an address you can take, and it's still there after the current statement: \`name\`, \`rules[0]\`, \`*p\`.
- An **rvalue** is a temporary that's about to disappear at the end of the statement: \`std::string("x")\`, the result of \`name + ".bak"\`, or a function's by-value return value.

An **rvalue reference**, written \`T&&\`, is a reference that binds only to rvalues. Each kind of reference binds to different things:

| Reference | Binds to | Why |
|---|---|---|
| \`T&\` | lvalues only | The function may change the caller's object, so it must be an object the caller still has |
| \`const T&\` | lvalues and rvalues | Read-only, so a temporary is fine |
| \`T&&\` | rvalues only | Nobody will use the object again, so the function may take its resources, such as its heap buffer |

Now the confusing part, which trips up almost everyone. \`std::move(x)\` doesn't move anything. It's only a cast. A **cast** is an instruction to treat a value as a different type. \`std::move\` turns the lvalue \`x\` into an rvalue, which says "you may take my resources". The taking happens later, and only if the code that receives the rvalue actually takes them. The usual taker is a move constructor. A **move constructor** builds a new object by taking another object's resources.

Let's watch that happen:

\`\`\`cpp
#include <iostream>
#include <string>
#include <utility>

void show(const std::string& s) { std::cout << "lvalue: " << s << '\\n'; }   // const&: binds to anything
void show(std::string&& s)      { std::cout << "rvalue: " << s << '\\n'; }   // &&: binds only to rvalues

int main() {
    std::string name = "scan.log";        // name is an lvalue: it has a name and an address

    show(name);                           // lvalue: scan.log
    show(name + ".bak");                  // name + ".bak" is a temporary, an rvalue
    show(std::move(name));                // std::move casts name to an rvalue
    std::cout << "name still has " << name.size() << " chars\\n";   // show() took nothing

    std::string kept = std::move(name);   // the move constructor takes name's buffer here
    std::cout << "kept: " << kept << '\\n';
}
\`\`\`

With GCC 13 in WSL it prints:

\`\`\`text
lvalue: scan.log
rvalue: scan.log.bak
rvalue: scan.log
name still has 8 chars
kept: scan.log
\`\`\`

Let's walk through it:

1. When both overloads of \`show\` fit, the compiler picks the \`&&\` one for an rvalue.
2. \`show(std::move(name))\` chose it. But that version only printed, so \`name\` kept its 8 characters.
3. Reading \`name\` there is safe only because nothing took from it. After a real move, such as the line that builds \`kept\`, don't read \`name\` again.

One more rule follows from the same idea. A parameter declared \`std::string&& s\` is an lvalue inside its function, because it has a name. So if the function wants to pass \`s\` on as an rvalue, for example to move it into a member, it has to write \`std::move(s)\` again. And binding an rvalue reference straight to an lvalue, as in \`std::string&& r = name;\`, doesn't compile:

\`\`\`text
error: cannot bind rvalue reference of type 'std::string&&' {aka 'std::__cxx11::basic_string<char>&&'} to lvalue of type 'std::string' {aka 'std::__cxx11::basic_string<char>'}
\`\`\``,
      },
    ],
    example: {
      title: 'Review the slow scanner diff',
      steps: [
        `Start with the input. The diff changes \`bool matches(const Rule& rule, const File& file)\` to take \`Rule rule\`, and the loop from \`for (const auto& rule : rules)\` to \`for (auto rule : rules)\`. Each \`Rule\` holds a \`std::string\` pattern and a \`std::vector\` of bytes. A scan checks 10,000 rules against each of 100,000 files.`,
        `Count the cost. Two copies per rule per file is 2 × 10,000 × 100,000, or 2 billion copies. And copying a long string or a non-empty vector allocates heap memory and copies bytes. So the decision is to request changes, and restore \`const Rule&\` and \`const auto&\`. Both places only read, so \`const\` is correct.`,
        `Now prove it. The copy-counting test above reports 6 copies for 3 rules with the agent's version, and 0 with yours. Keep it in the test suite with its \`assert\`, so a later change can't bring the copies back unnoticed. For the time cost, don't guess: measure the scan before and after with a benchmark. A **benchmark** is a program that times the code on a fixed input.`,
        `What about the close alternative, \`Rule&\` without \`const\`? It also avoids the copies. But it allows \`matches\` to change the caller's rules, and it doesn't compile when the caller only has a \`const\` vector of rules. \`const Rule&\` is the form that says "read only".`,
      ],
      result: `The review restores zero copies per call, and a test now guards it. You can explain the decision with the table: a large object that is only read is passed as \`const T&\`.`,
    },
    agentMistake: `Remember the getter that forgot its \`const\`? Here's the agent's "fix" for that compiler error:

\`\`\`cpp
// The compiler said log_engine cannot call name() on a const Engine.
// The agent removed const from the parameter instead of adding it to the getter:
void log_engine(Engine& e) {
    std::cout << e.name() << '\\n';
}
\`\`\`

It compiles. But now every caller of \`log_engine\` must pass a non-const \`Engine\`. The next caller that holds a \`const Engine&\` fails to compile, so the agent removes \`const\` there too. The damage spreads outward, all from one missing word.

How to catch it in review:

- When a diff removes \`const\` from a parameter to make code compile, look for a getter that is missing \`const\`.
- Flag \`for (auto x : container)\` and by-value parameters for types that hold strings or vectors.
- Let a tool help. **clang-tidy** is a tool that checks C++ source for known mistakes. It can flag all of these with \`performance-for-range-copy\`, \`performance-unnecessary-value-param\` and \`readability-make-member-function-const\`.`,
    verify: `- Count copies with a test type, as in the section above, and \`assert\` the expected number.
- Run clang-tidy with the three checks. The \`--\` separates clang-tidy's options from the compiler flags:

\`\`\`bash
clang-tidy scanner.cpp \\
  --checks='-*,performance-for-range-copy,performance-unnecessary-value-param,readability-make-member-function-const' \\
  -- -std=c++20
\`\`\`

- Measure the time before and after with a benchmark, instead of guessing whether a copy matters.`,
    misconception: {
      claim: `Passing by \`const&\` is always the fastest choice.`,
      correction: `Not for small types. For \`int\`, \`double\`, pointers and \`std::string_view\`, passing by value is as cheap or cheaper. The value fits in a register, and the function doesn't have to follow an address. A **register** is the CPU's fastest storage.

There's a second exception. When a function keeps its argument, such as a setter that stores a string, taking it by value and moving it into place can save a copy for callers who pass temporaries. So \`const T&\` is the default for large objects that are only read, not a rule for everything.`,
    },
    recap: [
      `A pointer holds an address, can be null and can be re-pointed. A reference is another name for one object and can't be re-attached. Neither owns the object.`,
      `Pass small values by value, large read-only objects by \`const&\`, objects you change by \`&\`, optional objects by \`*\`, and arguments you keep by value plus \`std::move\`.`,
      `Getters should be \`const\`. A diff that removes \`const\` from a parameter to make code compile usually fixes the wrong place.`,
      `An lvalue has a name, and an rvalue is a temporary about to disappear. \`T&&\` binds only to rvalues, and \`std::move\` is only a cast that lets an lvalue be treated as one.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `What does \`for (auto rule : rules)\` do that \`for (const auto& rule : rules)\` doesn't?`,
        answer: `It copies each element into a new \`rule\` object on every pass. That runs the copy constructor, and for strings and vectors it usually allocates memory. \`const auto&\` reads each element in place, with no copy, and forbids changes. You might expect \`auto\` to keep the reference. It doesn't. Plain \`auto\` always makes a new object.`,
      },
      {
        kind: 'scenario',
        question: `\`void set_tags(std::vector<std::string> tags) { tags_ = std::move(tags); }\` stores the tags in a member. An agent changes it to take \`const std::vector<std::string>& tags\` and write \`tags_ = tags;\` "to avoid a copy". Is that better?`,
        answer: `Not in general. The function stores the tags, so one copy into \`tags_\` has to happen somewhere. With the original by-value version, a caller passing a temporary pays only a cheap move, and a caller passing a named vector pays one copy. With \`const&\`, every caller pays a full copy inside \`tags_ = tags\`, including the ones that passed temporaries. The nearest wrong belief is "const& always avoids copies". It avoids the copy at the call, but here the copy just moves into the function body.`,
      },
      {
        kind: 'transfer',
        question: `You port the C# method \`int Total(List<int> sizes)\` to C++. The method only reads \`sizes\`. Which parameter type do you choose, and why not the two other obvious ones?`,
        answer: `\`int total(const std::vector<int>& sizes)\`. A vector can be large, and the function only reads it, so \`const&\` avoids a copy and promises not to change it. The direct-looking translation, \`std::vector<int> sizes\` by value, would copy every element on each call, while the C# version copied only a reference to the list. And \`std::vector<int>& sizes\` would suggest the function changes the caller's vector. It would also refuse temporaries and \`const\` vectors.`,
      },
    ],
    sources: [
      { title: 'C++ Core Guidelines F.16: pass cheap types by value, others by reference to const', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rf-in' },
      { title: 'cppreference: Reference declaration', url: 'https://en.cppreference.com/w/cpp/language/reference' },
      { title: 'clang-tidy: performance-unnecessary-value-param', url: 'https://clang.llvm.org/extra/clang-tidy/checks/performance/unnecessary-value-param.html' },
    ],
  },
  'memory-raii': {
    minutes: 40,
    problem: `A scan function allocates a 1 MiB read buffer with \`new\`, opens a file, and frees the buffer with \`delete\` at the end. That buffer is 1,048,576 bytes. Then an agent adds an early \`return false;\` for empty files.

Now every empty file leaks 1 MiB. A security service runs for weeks, so it slowly grows until someone notices.

How do you make that impossible? In C#, you'd write a \`using\` block, which calls the object's cleanup method, \`Dispose()\`, when the block ends. C++ goes one step further. It ties cleanup to the object's lifetime, with no special syntax where the object is used. This lesson shows how.`,
    sections: [
      {
        title: 'RAII: cleanup lives in the destructor',
        body: `The idea has an awkward name, so let's start with the words you'll need:

- **RAII** stands for Resource Acquisition Is Initialization.
- A **resource** is anything you must give back, such as heap memory, an open file, a network socket or a lock.
- A **socket** is one end of a network connection.
- A **thread** is one of several sequences of instructions that a program can run at the same time.
- A **lock** is an object that lets only one thread at a time into a piece of code. The concurrency module covers threads and locks.

Here's the idea behind the name. An object acquires the resource in its constructor and releases it in its destructor. Destructors run automatically whenever the object goes out of scope. That's true whether it reaches the closing brace, leaves through an early \`return\`, or has an exception pass through. So the release can't be forgotten.

Let's see the problem first. Here's the leaking version, with manual cleanup on every path. It uses C's file functions, which work through a \`std::FILE*\` pointer. A few pieces you need to read it:

- \`1 << 20\` is 2 to the power 20, which is 1 MiB. On numbers, \`<<\` isn't printing. It's the left-shift operator, as in C#, and shifting 1 left by 20 places doubles it 20 times.
- \`new unsigned char[n]\` allocates an array of \`n\` bytes. Memory from this array form, \`new[]\`, must be freed with \`delete[]\`.
- \`std::fopen\` opens a file and returns a null pointer if it fails, which \`if (!f)\` tests. \`"rb"\` means read, binary.
- \`std::fread\` reads up to the given number of bytes into \`buf\` and returns how many it read. \`std::fclose\` closes the file.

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

Count the exits. There are three ways out of this function, and only one of them frees \`buf\`. Every new early return is another chance to forget.

Now the RAII version, where each resource is held by an object that cleans up after itself:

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

The new pieces:

- \`std::ifstream\` is the standard file input stream.
- \`std::ios::binary\` opens the file in binary mode, the same as the \`"b"\` in \`"rb"\` above.
- \`std::vector<char> buf(1 << 20)\`, with parentheses, makes a vector of 1 MiB of zero bytes.
- \`if (!in)\` is true when the file failed to open.
- \`buf.data()\` is a pointer to the vector's first byte, and \`in.gcount()\` is how many bytes the last \`read\` actually got.

Why is this safer? The cleanup belongs to the type. Every \`std::ifstream\` closes its file at the end of its scope, so there's nothing for the caller to forget.

C# is different. In \`using var f = File.OpenRead(path);\`, the file is closed at the end of the block only because the caller wrote \`using\`. Leave \`using\` out, and the code still builds with no warning. The file then stays open after the method returns, until the garbage collector gets around to it. The garbage collector is the part of .NET that frees unused objects.`,
      },
      {
        title: '`std::unique_ptr`: exactly one owner',
        body: `RAII works for any resource, and the most common resource is a heap object. That's what smart pointers are for. A **smart pointer** is an object that holds a pointer and deletes what it points to in its own destructor. In other words, it's RAII for heap objects.

\`std::unique_ptr<T>\` is the one you'll use most. It has exactly one owner. \`T\` is the type of the object it points to, written in angle brackets as in a C# generic such as \`List<T>\`.

Here's how it behaves:

- You create one with \`std::make_unique<T>(...)\`. That creates a \`T\` on the heap, passes the arguments in the parentheses to its constructor, and returns the \`unique_ptr\` that owns it.
- It can't be copied. Why not? Two owners would delete the object twice.
- It can be **moved** with \`std::move\`. Moving hands ownership to another \`unique_ptr\` and leaves the source empty, which means null.
- It's cheap. The **deleter** is the code that frees the object, and it's plain \`delete\` unless you supply your own. With that default deleter, a \`unique_ptr\` is usually the same size as a raw pointer, and it costs nothing extra at run time.

You use a \`unique_ptr\` like a raw pointer. In the code below, \`b->name\` reaches a member of the object, and comparing it with \`nullptr\` tests whether it is empty.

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

Use \`unique_ptr\` as the default whenever one place owns a heap object, for example a class member \`std::unique_ptr<Parser> parser_;\`.

It can also own things that aren't C++ objects at all, such as a handle from a C library. A **handle** is a value a library gives you to identify something it manages, like the \`std::FILE*\` of an open file. A handle isn't freed with \`delete\`. It needs the library's own function, such as \`std::fclose\`.

So you give the \`unique_ptr\` a custom deleter. That's a small type with one member function, \`operator()\`, which takes the handle and releases it. \`operator()\` is what runs when you call an object like a function. If \`closer\` is a \`FileCloser\`, then \`closer(f)\` calls it.

In the code, the deleter's type goes second in the angle brackets. \`using FilePtr = ...;\` gives that long type a short name, like a C# \`using\` alias. It has nothing to do with a C# \`using\` block.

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
        body: `Sometimes one owner isn't enough. Say several parts of the program all need an object, and it should live until the last of them is done. That's \`std::shared_ptr<T>\`. It allows several owners.

How does it know when the last owner is gone? It keeps a reference count. The **reference count** is the number of \`shared_ptr\`s that currently own the object. It lives in a separate block of memory called the **control block**.

- You create one with \`std::make_shared<T>(...)\`, which works like \`make_unique\`.
- Copying a \`shared_ptr\` adds one to the count.
- Destroying or resetting one subtracts one.
- When the count reaches zero, the object is deleted.

In the code, \`use_count()\` reports the count, and \`reset()\` makes one \`shared_ptr\` let go of its object.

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

That flexibility has costs. The count updates are atomic. An **atomic** update happens as one step that another thread can't interrupt halfway, so the count stays correct when several threads copy the same \`shared_ptr\` at once. Atomic updates cost more than copying a raw pointer. Ownership also becomes harder to follow. So prefer \`unique_ptr\`, unless several owners are truly needed.

Reference counting also has one blind spot, and it's why \`shared_ptr\` everywhere doesn't make leaks impossible. If A owns B and B owns A, neither count can ever reach zero. And C++ has nothing else that would notice.

The C# garbage collector would notice. It doesn't count references. It frees every object it can't reach from the variables still in use, so two C# objects that refer only to each other are still freed.

Here a parent and its child each hold a \`shared_ptr\` to the other:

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

So how do you break the cycle? With \`std::weak_ptr<T>\`. A \`weak_ptr\` refers to an object owned by \`shared_ptr\`s, without adding to the count. To use the object, you call \`lock()\`. Despite the name, this has nothing to do with the thread locks from the start of the lesson. It returns a \`shared_ptr\` if the object still exists, and an empty one if it's gone.

Change the back-pointer to \`std::weak_ptr<Node> parent;\`, and the same program prints \`free root\` and then \`free leaf\`. LeakSanitizer is silent. The step-through diagram after these sections shows the counts changing.`,
      },
    ],
    example: {
      title: 'Fix a parent and child leak in a scan tree',
      steps: [
        `Here's the input: a scan tree. An archive node owns its children through \`std::shared_ptr<Node> child\`. Each child points back with \`std::shared_ptr<Node> parent\`, so it can report its full path. A test builds a root and a leaf, lets them go out of scope, and counts destructor calls. Expected 2, observed 0. LeakSanitizer reports two indirect leaks of 80 bytes.`,
        `So why? Each node has two owners. \`root\` is owned by the local \`root\` and by \`leaf->parent\`. \`leaf\` is owned by the local \`leaf\` and by \`root->child\`. When the locals die, each count drops to 1, and nothing else will ever drop it to 0.`,
        `The decision starts with a question: who should own whom? A parent should keep its children alive. A child only needs to look up its parent. So \`child\` stays a \`shared_ptr\`, and \`parent\` becomes a \`std::weak_ptr<Node>\`. The test now counts 2 destructor calls, the program prints \`free root\` then \`free leaf\`, and LeakSanitizer is silent.`,
        `What about the close alternative, a raw pointer \`Node* parent\`? It also breaks the cycle, and it's common when a child can never outlive its parent. But suppose a report keeps a leaf alive after the tree is gone. Then the raw pointer dangles, while \`weak_ptr::lock()\` returns empty and the code can check. Calling \`reset()\` on the members by hand at the end also works, until an early return or an exception skips it.`,
      ],
      result: `With \`weak_ptr\` for the back-pointer, ownership flows one way, from parent to child. Both nodes are freed when the last outside owner goes away. The destructor-count test and LeakSanitizer both confirm it.`,
    },
    agentMistake: `Agents make two common mistakes here. The first is raw \`new\` and \`delete\` in new code, which brings back the early-return leak from the opening problem. The second is subtler: creating two \`shared_ptr\`s from the same raw pointer.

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

Why is that a problem? Each \`shared_ptr\` built from a raw pointer gets its own control block, with its own count of 1. Neither knows about the other, so both of them delete the object.

ASan stops the program. With this \`Engine\`, it reports \`heap-use-after-free\`, because the second delete first runs the destructor on memory that's already freed. With a type that has no destructor work, it reports \`attempting double-free\`.

How to catch it in review:

- Any \`new\` outside the constructor of a resource-owning class needs a reason. Prefer \`std::make_unique\` and \`std::make_shared\`.
- \`std::shared_ptr<T>(raw)\`, where \`raw\` came from somewhere else, is suspicious.
- Two types that hold \`shared_ptr\`s to each other form a cycle. Typical pairs are a parent and its child, or a session and the callback object it reports progress to. One side should be a \`weak_ptr\`.`,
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

A clean run prints nothing and exits with 0. With the cycle, the \`assert\` fails. Without the \`assert\`, LeakSanitizer prints \`detected memory leaks\` at exit, and the exit status is non-zero. So CI fails either way.`,
    misconception: {
      claim: `A C++ destructor \`~Engine()\` is like a C# finalizer \`~Engine()\`: it runs some time after the object is no longer used, so cleanup that matters shouldn't depend on it.`,
      correction: `The syntax is the same, and the meaning is the opposite. A C++ destructor runs at an exact point:

- when a local reaches the closing brace of its scope, including early returns and exceptions passing through,
- when \`delete\` runs,
- or when the object that owns it is destroyed.

RAII depends on that timing, and the compiler calls the destructor for you on every path.

A C# finalizer is cleanup that the garbage collector runs whenever it decides. In a .NET 9 test, that wasn't until the test forced a collection. That's why C# code closes files with a \`using\` block instead, which calls the cleanup method \`Dispose()\` at the end of the block.`,
    },
    recap: [
      `RAII puts the release of a resource in a destructor, so every exit path cleans up, including early returns and exceptions. Unlike a C# finalizer, a C++ destructor runs at a known point, and no \`using\` block is needed.`,
      `\`unique_ptr\` is the single, move-only owner and the default choice. \`shared_ptr\` counts owners and pays for atomic updates. It isn't a garbage collector, so cycles leak. \`weak_ptr\` watches without owning, and breaks cycles.`,
      `Verify ownership with destructor-count tests and with LeakSanitizer.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `What is \`a\` after \`auto b = std::move(a);\`, when \`a\` is a \`std::unique_ptr<Engine>\`?`,
        answer: `\`a\` is empty, meaning null. The standard guarantees that for a moved-from \`unique_ptr\`. The \`Engine\` itself was neither copied nor destroyed. It's now owned by \`b\`. Two answers sound right and aren't: "the Engine was copied", which can't happen because a \`unique_ptr\` can't be copied, and "the Engine was deleted", which happens only when \`b\` is destroyed.`,
      },
      {
        kind: 'scenario',
        question: `A \`ScanSession\` holds a \`std::shared_ptr<ProgressCallback>\`. The callback is an object the session calls to report progress. The callback, in turn, holds a \`std::shared_ptr<ScanSession>\` so it can read the session state. Finished sessions are never freed. What do you change, and how do you prove it?`,
        answer: `The two objects own each other, so neither count reaches zero. Make the callback hold a \`std::weak_ptr<ScanSession>\`, and call \`lock()\` each time it reports. If \`lock()\` returns empty, the session is gone and the callback does nothing. Prove it with a test that counts \`ScanSession\` destructor calls after a session finishes, and run it under LeakSanitizer. A raw pointer is the nearest alternative, but it dangles if the callback runs after the session is destroyed.`,
      },
      {
        kind: 'transfer',
        question: `A C library gives you \`engine_t* engine_open()\` and \`void engine_close(engine_t*)\`. How do you make it impossible for SDK code to forget \`engine_close\`?`,
        answer: `Wrap the handle in RAII. Use a \`std::unique_ptr<engine_t, EngineCloser>\` whose deleter calls \`engine_close\`, or a small class whose destructor calls it. Then every return path and every exception closes the engine automatically. The nearest wrong answers are "call \`engine_close\` before every return", which breaks with the next early return someone adds, and using \`shared_ptr\` by default. That works, but it adds atomic counting when there's only one owner.`,
      },
    ],
    sources: [
      { title: 'cppreference: RAII', url: 'https://en.cppreference.com/w/cpp/language/raii' },
      { title: 'cppreference: std::shared_ptr', url: 'https://en.cppreference.com/w/cpp/memory/shared_ptr' },
      { title: 'cppreference: std::weak_ptr', url: 'https://en.cppreference.com/w/cpp/memory/weak_ptr' },
    ],
  },
  'memory-move': {
    minutes: 37,
    problem: `An agent writes a small \`Buffer\` class. It owns a block of bytes allocated with \`new[]\`, and frees them in its destructor. It compiles.

Then the first test that copies a \`Buffer\` dies with a double free. What happened? The agent never wrote a copy constructor, so the compiler generated one. That generated copy duplicated the pointer, not the bytes. Now two objects think they own the same block, and both free it.

Every class that owns a raw resource has this trap, and reviewers look for it on sight. By the end of this lesson, you will too.`,
    sections: [
      {
        title: 'What the compiler writes for you',
        body: `Let's start with what C++ does when you don't say anything. A C++ class has five **special member functions** that control copying, moving and destruction. If you don't write them, the compiler may generate them for you:

| Function | Signature | Runs when |
|---|---|---|
| Destructor | \`~Buffer()\` | The object dies |
| Copy constructor | \`Buffer(const Buffer&)\` | A new object is made from an existing one, as in \`Buffer b = a;\` |
| Copy assignment | \`Buffer& operator=(const Buffer&)\` | An existing object is overwritten, as in \`b = a;\` |
| Move constructor | \`Buffer(Buffer&&)\` | A new object is made from one you no longer need, as in \`Buffer b = std::move(a);\` |
| Move assignment | \`Buffer& operator=(Buffer&&)\` | An existing object takes over one you no longer need, as in \`b = std::move(a);\` |

Two pieces of syntax in that table. \`operator=\` is the member function that runs when \`=\` assigns to an object that already exists. The \`&&\` in \`Buffer&&\` is explained in the next section.

So what does the generated copy actually do? It copies each member in turn. Whether that's safe depends on the member:

- For a \`std::vector\` member, the copy is deep. A **deep copy** duplicates the data itself, and here the vector's own copy constructor copies the elements.
- For a raw pointer member, it copies only the address. That's a **shallow copy**: two objects end up pointing at the same data.

After a shallow copy, two objects both believe they own the same buffer, and both destructors free it:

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

One new piece of syntax: \`new unsigned char[n]{}\` allocates an array of \`n\` bytes, and the \`{}\` sets them all to zero. Memory from \`new[]\` is freed with \`delete[]\`.

Under ASan the program stops at the second free:

\`\`\`text
ERROR: AddressSanitizer: attempting double-free on 0x502000000010 in thread T0:
    #0 ... in operator delete[](void*)
    #1 ... in Buffer::~Buffer() dfree.cpp:6
\`\`\`

The step-through diagram after these sections shows the shallow copy, the deep copy and the move side by side.`,
      },
      {
        title: 'Deep copy and move',
        body: `So what should a copy of \`Buffer\` do? It should be a deep copy: allocate a new buffer, and copy the bytes into it.

But copying is wasteful when the source is about to be thrown away, such as a temporary or a local being returned. Why copy bytes nobody will read again? A **move** takes the source's pointer instead. Then it sets the source's pointer to null, so the source's destructor frees nothing. That's why a move costs the same for 16 bytes or 16 MB.

How does the compiler know when it may move? Through the parameter type. The move constructor takes a \`Buffer&&\`, which is an rvalue reference. You met these in the pointers and references lesson, so here's a short reminder:

- An **rvalue** is a temporary that's about to disappear.
- An **lvalue** is an object with a name, such as \`a\`.
- An **rvalue reference** binds only to rvalues, not to lvalues.

\`std::move(a)\` doesn't move anything by itself. It's a cast. A **cast** is an instruction to treat a value as a different type. \`std::move\` turns the lvalue \`a\` into an rvalue, which says "you may take \`a\`'s contents". So the compiler picks the move constructor instead of the copy constructor.

Here's a \`Buffer\` with both:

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

A few details in that code:

- \`std::copy(first, last, dest)\` copies the elements from \`first\` up to, but not including, \`last\` into \`dest\`.
- \`other.data_ + other.size_\` is pointer arithmetic. **Pointer arithmetic** means adding a number to an address. Here it gives the address \`size_\` bytes after the start, just past the last byte.
- In \`const unsigned char* data() const\`, the first \`const\` means callers can't change the bytes through the returned pointer. The second means \`data()\` doesn't change the \`Buffer\`.
- \`= delete\` turns an operation into a compile error.

Then there's \`noexcept\`. It promises that the function never throws an exception. Why does that matter here? When a \`std::vector\` runs out of room, it allocates a bigger block and transfers every element into it. Moving them would be cheap. But if one move threw an exception halfway, some elements would already have left the old block, and the vector couldn't put things back.

So the vector moves its elements only when their move constructor is \`noexcept\`, or when the type can't be copied at all. Otherwise it copies them, so that a failure halfway leaves the old contents intact. The invalidation lesson shows this growth step in detail.

Finally, what's left in the source after a move? Standard library types leave it in a **valid but unspecified state**. You may assign it a new value or let it be destroyed, but don't read its value. A moved-from \`std::unique_ptr\` is guaranteed to be empty. A moved-from \`std::string\` is often empty in practice, but nothing promises that. The \`Buffer\` above defines its own moved-from state, which is empty. That's why its test may check it.`,
      },
      {
        title: 'The rule of zero, three and five',
        body: `So which special members should you write? Three rules of thumb answer that.

- **Rule of three.** If a class needs a custom destructor, copy constructor or copy assignment, it almost certainly needs all three. A custom destructor is the sign that the class owns something by hand.
- **Rule of five.** Since C++11, also add the move constructor and move assignment. C++11 is the 2011 standard, which introduced moves. Why write them yourself? Declaring a destructor or a copy operation stops the compiler from generating the move operations, so \`std::move\` silently falls back to copying. And even when the compiler does generate a move constructor, it moves each member in turn. For a raw pointer, that means copying the address and leaving the source unchanged.
- **Rule of zero.** Best of all, hold resources only in members that manage themselves, such as \`std::vector\`, \`std::string\` and \`std::unique_ptr\`. Then write none of the five.

Here's \`Buffer\` under the rule of zero:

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

And here's how to choose:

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
        `Here's the input: the \`Buffer\` with \`new[]\`, \`delete[]\` and no copy constructor. The test does \`Buffer b = a;\` and lets both go out of scope. Under ASan it stops with \`attempting double-free\` inside \`~Buffer\`.`,
        `The decision starts with a question: should a \`Buffer\` be copyable? A buffer of file bytes can reasonably be copied, so copies must be deep. You could write all five special members, or let \`std::vector<unsigned char>\` own the bytes. You choose the rule of zero. Replace the raw pointer with the vector, and delete the hand-written destructor.`,
        `Re-run under ASan, and it's silent. Then add tests that check behavior, not only the absence of a crash. Copy \`a\` into \`b\`, change a byte through \`b.data()\`, and assert the byte in \`a\` is unchanged. That proves the copy is deep. Move \`a\` into \`c\` and assert \`c.size() == 16\`. Don't assert anything about \`a\` after the move. The hand-written \`Buffer\` defined its own empty moved-from state, so its test could check it. This version doesn't define one, so treat \`a\` like any moved-from object: assign it a new value or let it be destroyed, but don't read it.`,
        `Why not the close alternative, writing only the copy constructor? \`Buffer b = a;\` now works. But \`b = a;\` on an existing \`b\` still uses the generated copy assignment. That copies the pointer, leaks \`b\`'s old buffer, and sets up a double free. This is why the rule names all three functions.`,
      ],
      result: `The rule-of-zero \`Buffer\` copies deeply, moves cheaply and frees itself, with no special member functions written by hand. ASan is clean, and the tests check real behavior.`,
    },
    agentMistake: `Here's an agent mistake to watch for: using an object after moving from it.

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

With GCC's library this printed \`queued 0 bytes\`. Another library is allowed to print something else. Either way, the log line is wrong.

Two related mistakes:

- \`std::move\` on a \`const\` object silently copies. A \`const\` object can't be taken from, and the copy constructor accepts it.
- \`return std::move(local);\` can stop the compiler from building the return value directly in the caller. Plain \`return local;\` already moves, or does better. GCC and Clang warn about this with \`-Wpessimizing-move\`.

How to catch it in review: after any \`std::move(x)\`, the only safe uses of \`x\` are assigning it a new value or letting it be destroyed. clang-tidy's \`bugprone-use-after-move\` check finds most cases.`,
    verify: `- ASan finds the shallow-copy bug. It reports \`attempting double-free\`, or \`heap-use-after-free\` if a destructor reads the freed memory first:

\`\`\`bash
g++ -std=c++20 -g -fsanitize=address buffer_test.cpp -o buffer_test && ./buffer_test
\`\`\`

- Write behavior tests. After a copy, changing the copy must not change the original. After a move, the destination must hold the data.
- Run clang-tidy for use-after-move:

\`\`\`bash
clang-tidy buffer.cpp --checks='-*,bugprone-use-after-move' -- -std=c++20
\`\`\`

- Compile with \`-Wall\` to get \`-Wpessimizing-move\` warnings.`,
    misconception: {
      claim: `\`std::move(x)\` moves \`x\`, so after that line \`x\` is empty.`,
      correction: `The name makes this an easy mistake. \`std::move\` is only a cast. It marks \`x\` as safe to take from. The actual work happens in a move constructor or move assignment, if the type has one and the code calls one.

So if nothing takes from \`x\`, nothing happens to it. If \`x\` is \`const\`, or its type has no move operations, a copy is made instead. And when a move does happen, standard types leave the source valid but unspecified, which isn't the same as empty.`,
    },
    recap: [
      `The generated copy copies each member. For a raw owning pointer that's a shallow copy, and it ends in a double free.`,
      `A move takes over the source's resources and leaves the source valid but unspecified. \`std::move\` itself is only a cast.`,
      `Prefer the rule of zero. If a class must own a raw resource, write all five special members or delete the copies.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `A \`Buffer\` class declares only a destructor, which frees its raw pointer member. What do \`Buffer b = a;\` and \`Buffer c = std::move(a);\` do?`,
        answer: `Both make shallow copies. The compiler still generates the copy constructor, which copies the pointer. It doesn't generate a move constructor, because a destructor is declared, so \`std::move(a)\` falls back to the copy constructor. Three objects now share one buffer, and the destructors free it more than once. Don't assume "the generated move constructor nulls the source". Even when a move constructor is generated, it moves a raw pointer by copying it and leaves the source unchanged.`,
      },
      {
        kind: 'scenario',
        question: `An SDK class wraps an operating-system handle: \`class EngineHandle { void* h_; public: ~EngineHandle() { close_engine(h_); } };\`. Here \`void*\` is a pointer to memory of unknown type, which C interfaces often use for handles. What should copying and moving do?`,
        answer: `Copying should be deleted. Two objects with the same handle would close it twice, and copying the pointer value can't create a second real handle. Moving should be allowed. The move constructor takes \`h_\` and sets the source's \`h_\` to \`nullptr\`, and the destructor skips \`close_engine\` when \`h_\` is null. Holding the handle in a \`std::unique_ptr\` with a custom deleter gives you exactly that, under the rule of zero. The nearest wrong answer is a deep copy, which has no meaning for a handle unless the API offers a call that opens a second one.`,
      },
      {
        kind: 'transfer',
        question: `A C# developer asks why C++ needs move semantics when C# doesn't. Answer in two sentences.`,
        answer: `In C# most objects are class instances, so passing, returning or storing one copies only a reference, never the object's contents. In C++ every object is a value that is copied on assignment, like a C# struct, so without moves, returning or storing a large object would copy its whole buffer, and a move lets the new object take over the buffer by copying one pointer instead. Don't add "moves save memory". Moves save copying work, and the memory in use afterwards is the same.`,
      },
    ],
    sources: [
      { title: 'cppreference: The rule of three/five/zero', url: 'https://en.cppreference.com/w/cpp/language/rule_of_three' },
      { title: 'cppreference: Move constructors', url: 'https://en.cppreference.com/w/cpp/language/move_constructor' },
      { title: 'clang-tidy: bugprone-use-after-move', url: 'https://clang.llvm.org/extra/clang-tidy/checks/bugprone/use-after-move.html' },
    ],
  },
  'memory-ub': {
    minutes: 40,
    problem: `An SDK that runs on customer machines has to handle untrusted input safely. An agent submits a parser for a file header, and its tests pass on every machine you try.

But give it a truncated 6-byte file, and it reads 2 bytes past the end of the buffer. Nothing crashes, because the memory after the buffer happens to be readable. So the tests stay green while the parser reads bytes that aren't part of the file.

C++ calls this undefined behavior, and the reliable way to see it is to build the tests with sanitizers. This lesson explains why it hides, and how to make it show up.`,
    sections: [
      {
        title: 'What undefined behavior means',
        body: `The C++ standard lists operations whose result it doesn't define. For these, it places no requirements at all on what happens. This is **undefined behavior**, or UB. The program may crash, may print garbage, or may appear to work. And the outcome can change with the compiler, the optimization level, or an unrelated edit.

Why would a language allow that? Because C++ chose speed, so it adds no checks by default. C# defines these cases instead:

- A bad index or a null reference stops the code with an exception, an error object a \`catch\` block can handle.
- \`int\` arithmetic wraps around at 32 bits. Inside a \`checked\` block, it stops with an \`OverflowException\` instead.

Now the part that surprises people. The compiler is allowed to assume UB never happens, and the optimizer uses that assumption. Signed integer overflow is UB. So in this function, the compiler may assume \`x + 1\` never wraps:

\`\`\`cpp
bool will_overflow(int x) { return x + 1 < x; }   // meant to detect overflow
\`\`\`

With \`g++ -O2\`, the whole body compiles to "return false". In the assembly, that's \`xorl %eax, %eax\`. **Assembly** is the readable text form of machine code. Why "return false"? For a number that can't wrap, \`x + 1 < x\` is never true. So the check disappears.

The same function in C# returns \`true\` for \`int.MaxValue\`, the largest \`int\`. It does that in Debug and Release builds alike, because C# defines the wrap-around.

A correct C++ version compares before adding: \`return x == std::numeric_limits<int>::max();\`. \`std::numeric_limits<int>::max()\` is the largest \`int\`, from the \`<limits>\` header.

**See it yourself in Compiler Explorer** (https://godbolt.org). It's a website that compiles code in the browser and shows the assembly beside it.

1. Paste this two-line version of the function into the source pane. Why two lines? GCC 13 simplifies the one-line version to "return false" even without optimization, while it reads the code. The split version shows the optimizer's work more clearly.

\`\`\`cpp
bool will_overflow(int x) {
    int next = x + 1;
    return next < x;
}
\`\`\`

2. Choose an x86-64 GCC compiler, and type \`-O0\` in the compiler options box. \`-O0\` means no optimization, and the output below is from GCC 13. Find the three instructions that do the work: \`add eax, 1\` computes \`x + 1\`, \`cmp\` compares \`next\` with \`x\`, and \`setl al\` sets the result to 1 if \`next\` is less.
3. Change the options to \`-O2\`. The body shrinks to \`xor eax, eax\` and \`ret\`. Here \`eax\` is a register. A **register** is a storage slot inside the CPU, and \`eax\` is the one that holds an \`int\` or \`bool\` return value. XOR of a value with itself is 0, and 0 is \`false\`. The addition and the comparison are gone, because the optimizer assumed \`x + 1\` can't overflow, so \`next < x\` can never be true.

Compiler Explorer shows Intel notation by default. That's why it reads \`xor eax, eax\`, where plain \`g++ -S\` writes \`xorl %eax, %eax\`.

You can do the same check in WSL. A few flags first. \`-S -o -\` prints the assembly instead of building a program. \`-masm=intel\` picks the Intel notation. And \`grep -v\` drops the lines that start with a dot, which are notes for the assembler. Here's the output from GCC 13.3, with tabs shown as spaces:

\`\`\`text
$ g++ -O0 -S -masm=intel -o - will_overflow.cpp | grep -vE '^\\s*\\.|^[0-9]:'
_Z13will_overflowi:
    endbr64
    push    rbp
    mov     rbp, rsp
    mov     DWORD PTR -20[rbp], edi
    mov     eax, DWORD PTR -20[rbp]
    add     eax, 1
    mov     DWORD PTR -4[rbp], eax
    mov     eax, DWORD PTR -4[rbp]
    cmp     eax, DWORD PTR -20[rbp]
    setl    al
    pop     rbp
    ret
$ g++ -O2 -S -masm=intel -o - will_overflow.cpp | grep -vE '^\\s*\\.|^[0-9]:'
_Z13will_overflowi:
    endbr64
    xor     eax, eax
    ret
\`\`\`

\`_Z13will_overflowi\` is the function's mangled name, from the build lesson. \`endbr64\` is a marker that Ubuntu's GCC puts at the start of every function for a security feature, and you can ignore it.

One contrast before moving on. **Unsigned** integers are different: their arithmetic is defined to wrap around. So \`std::size_t(0) - 1\`, which is zero as a \`size_t\` minus one, gives the largest \`size_t\` value. That's defined behavior, and it often breaks bounds checks, as the example below shows.`,
      },
      {
        title: 'The core list, and the tool that catches each',
        body: `This is the core list of undefined behavior to know, with the tool that catches each one:

| Undefined behavior | Example | What catches it |
|---|---|---|
| Out-of-bounds access | \`v[v.size()]\`, reading past a buffer | ASan |
| Use-after-free | Using a pointer after \`delete\`, or after a vector reallocates | ASan |
| Dangling reference to a dead local | \`return &local;\`, a \`string_view\` of a local | Some compiler warnings, ASan (\`stack-use-after-return\`, \`stack-use-after-scope\`) |
| Signed integer overflow | \`INT_MAX + 1\` | UBSan |
| Reading an uninitialized variable | \`int n; return n;\` | Warnings (\`-Wuninitialized\`, \`-Wmaybe-uninitialized\`), MemorySanitizer (Clang on Linux), Valgrind. Not ASan. |
| Data race | Two threads write one \`int\` without a lock | TSan (GCC or Clang). Not available in MSVC. |

That table uses several new words, so let's take them one at a time:

- \`INT_MAX\` is the largest \`int\`.
- A vector **reallocates** when it runs out of room. It moves its elements to a bigger block of memory and frees the old one, so any pointer into the old block now points at freed memory. The invalidation lesson covers this in full.
- An **uninitialized** variable is one that was never given a value.
- **MemorySanitizer** is a Clang sanitizer that finds reads of such variables.
- **Valgrind** is a Linux tool that runs an unmodified program on a simulated processor and checks its memory use. It needs no rebuild, but it's much slower than the sanitizers.

The data race row needs a little more. A **thread** is a sequence of instructions that runs at the same time as the rest of the program and shares its memory. A **data race** happens when two threads access the same memory at the same time, at least one of them writes, and nothing orders the accesses.

Two things can order them:

- A **mutex** is a lock that only one thread can hold at a time, so the others wait their turn. The name is short for mutual exclusion, and in C++ it's \`std::mutex\`.
- An **atomic** variable is one whose every read and write happens as a single step that no other thread can split.

The concurrency module covers both.

Now let's see one of these tools at work. Here's UBSan's report for \`int y = x + 1;\` with \`x = INT_MAX\`:

\`\`\`text
ovf.cpp:6:9: runtime error: signed integer overflow: 2147483647 + 1 cannot be represented in type 'int'
\`\`\`

But watch what happens next. By default, UBSan prints this and lets the program continue. In that run the program went on to print \`-2147483648\` and exit with status 0, so a test would still pass. Add \`-fno-sanitize-recover=undefined\`, and UBSan stops the program with a non-zero status instead.

Three limits to remember:

- Sanitizers only check code that runs. A bug on a path no test reaches stays hidden. **Fuzzing** finds those paths by feeding a function many generated inputs, and it pairs well with ASan.
- ASan and TSan can't be in the same build, so CI runs them as separate jobs.
- MSVC supports ASan only. UBSan and TSan need GCC or Clang.`,
      },
      {
        title: 'Why "works on my machine" happens',
        body: `So why does the agent's parser pass everywhere? Memory is handed out from larger regions, so the bytes right after your buffer usually belong to your process and can be read. Reading them returns whatever happens to be there. Nothing crashes, and the data is quietly wrong.

Here's the agent's parser:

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

How to read it:

- \`std::uint8_t\` is one byte, an unsigned 8-bit integer. \`std::uint32_t\` is an unsigned 32-bit integer, which is 4 bytes.
- An **offset** is a position counted in bytes from the start of the buffer.
- \`buf.data()\` is a pointer to the first byte, and adding \`off\` to it gives the address \`off\` bytes further on.
- \`std::memcpy(&v, src, 4)\` copies 4 bytes from the address \`src\` into \`v\`, with no checks.
- Numbers such as \`0x4D\` are written in hexadecimal.

\`0x4D 0x5A\` are the letters "MZ" that start every Windows executable, so this is the kind of header a security SDK reads all the time. \`read_u32(header, 4)\` reads bytes 4 to 7, but only bytes 4 and 5 exist. The plain build printed \`3\` and exited normally. Under ASan:

\`\`\`text
ERROR: AddressSanitizer: heap-buffer-overflow on address 0x502000000014 ...
READ of size 4 at 0x502000000014 thread T0
    #0 ... in memcpy
    #1 ... in read_u32(...) parser.cpp:9
0x502000000016 is located 0 bytes after 6-byte region [0x502000000010,0x502000000016)
\`\`\`

The same mechanism explains other "works here, fails there" bugs:

- An uninitialized variable reads whatever an earlier function call left in that memory, and that differs between builds.
- An optimizer that inlines one more function can turn an unnoticed UB into a different result. To **inline** a call means copying the function's body into the caller. The optimizer decides this on its own. It's separate from the \`inline\` keyword in the build lesson, which is about the One Definition Rule.

So Debug and Release builds, GCC and MSVC, and your laptop and a customer's machine can all produce different results from the same UB.`,
      },
    ],
    example: {
      title: 'Fix the truncated-header read',
      steps: [
        `Start with the input: the 6-byte \`header\` and \`read_u32(header, 4)\`. The plain build returns a value built from 2 real bytes and 2 bytes of whatever follows. A test that only checks "no crash" passes.`,
        `Build the test with \`-g -O1 -Wall -Wextra -fsanitize=address,undefined -fno-sanitize-recover=undefined\`. ASan reports \`heap-buffer-overflow\`, \`READ of size 4\`, in \`read_u32\` at the \`memcpy\` line, \`0 bytes after 6-byte region\`. That drives the decision: the function must check the length before reading, and it must be able to return "no value".`,
        `The fix has two parts. First, return \`std::optional<std::uint32_t>\`. A \`std::optional\` is a value that is either present or empty, like C#'s \`uint?\`, which is a number that may also be \`null\`. \`std::nullopt\` means empty.

Second, check with subtraction, and guard the subtraction first. \`buf.size() - 4\` is the last offset where 4 bytes still fit, so any \`off\` above it is too far. But \`buf.size()\` is unsigned, so for a buffer of fewer than 4 bytes, \`buf.size() - 4\` would wrap to a huge number. The first half of the condition catches that case, and \`||\` stops there, as in C#, before the subtraction runs: \`if (buf.size() < 4 || off > buf.size() - 4) return std::nullopt;\`. Nothing is ever added to \`off\`, so a huge \`off\` from the file can't wrap.

The tests: offsets 0 and 2 return a value, offset 3 returns empty, and \`SIZE_MAX - 1\` returns empty. \`SIZE_MAX\` is the largest \`size_t\`. All of them pass under ASan and UBSan.`,
        `Why not the close alternative, \`if (off + 4 > buf.size()) return std::nullopt;\`? It looks right, and it passes the offset-3 test. But \`off\` comes from the file. With \`off = SIZE_MAX - 1\`, the unsigned sum \`off + 4\` wraps around to 2. The check passes, and the read goes out of bounds. ASan reports it as \`heap-buffer-overflow\`, \`2 bytes before 6-byte region\`.`,
      ],
      result: `The fixed parser refuses every offset that would read past the end, including huge offsets an attacker could choose. And the tests that prove it run under ASan and UBSan. The \`SIZE_MAX - 1\` test is the one that separates the correct check from the one that only looks correct.`,
    },
    agentMistake: `UBSan reports \`signed integer overflow\` in a loop that totals file sizes. Watch how the agent "fixes" the report:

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

The report is gone. Is the bug? No. Unsigned arithmetic wraps without UB, so UBSan has nothing to report, and the total is still wrong for large inputs. The agent silenced the tool instead of fixing the bug.

The real fix is a type wide enough for the answer, such as \`std::int64_t\`, or an explicit limit check. Add a test whose sizes add up to more than 2,147,483,647, the largest \`int\`.

How to catch it in review: be suspicious of any diff that does one of these right after a sanitizer report:

- changes a type,
- adds \`__attribute__((no_sanitize(...)))\`, which switches sanitizer checks off for one function,
- adds a sanitizer suppression. A **suppression** is an entry in a list of reports the sanitizer should ignore.

Ask why the report was wrong. If it wasn't wrong, the code still has the bug.`,
    verify: `Use one build for memory and UB checks, and a separate one for races:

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
- For parsers, try Clang's libFuzzer (\`clang++ -fsanitize=fuzzer,address\`). It calls a function with generated inputs and stops at the first sanitizer report.`,
    misconception: {
      claim: `Undefined behavior means the program crashes, so if the tests pass in both Debug and Release, there is none.`,
      correction: `UB has no required outcome. A crash is the lucky case, because you notice it. The parser above returned a plausible number in a plain build.

So what do passing tests show? Only that the tested inputs gave the expected output on that build, nothing more. To find UB, you need two things: tools that check every access, such as ASan, UBSan and TSan, and inputs that reach the bad paths.`,
    },
    recap: [
      `UB means the standard places no requirements on the result. The compiler assumes it never happens, and the program may crash, print garbage or appear to work.`,
      `ASan finds out-of-bounds, use-after-free and dangling stack accesses. UBSan finds signed overflow. TSan finds data races. Uninitialized reads need warnings, MemorySanitizer or Valgrind.`,
      `Sanitizers only check code that runs, so tests need hostile inputs such as truncated files and huge offsets.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Is \`unsigned int x = UINT_MAX; x = x + 1;\` undefined behavior? What about the same thing with \`int\` and \`INT_MAX\`? Here \`UINT_MAX\` and \`INT_MAX\` are the largest \`unsigned int\` and \`int\`.`,
        answer: `The unsigned case is defined. Unsigned arithmetic wraps, so \`x\` becomes 0. The signed case is undefined behavior, and UBSan reports it as "signed integer overflow". It's tempting to say "all overflow is UB". Only signed overflow is, which is exactly why switching to unsigned silences UBSan without fixing a wrong total.`,
      },
      {
        kind: 'scenario',
        question: `A test passes in Debug but fails in Release with GCC. The diff added \`int next = count + 1; if (next < count) return Error::Overflow;\`, where \`count\` is an \`int\`. What's going on, and what do you ask for?`,
        answer: `The check relies on signed overflow, which is UB. So at \`-O2\` the optimizer may treat \`next < count\` as always false and delete the check. Debug builds don't optimize, so the check survives there. Ask for a check that never overflows, such as \`count == std::numeric_limits<int>::max()\`, and for a UBSan test that passes \`INT_MAX\`. Don't conclude that GCC has a bug. The compiler followed the language rules.`,
      },
      {
        kind: 'transfer',
        question: `CI runs ASan only on Linux. A Windows-only function inside \`#ifdef _WIN32\` copies a registry value into a fixed-size buffer. How do you get sanitizer coverage for it?`,
        answer: `Linux CI never compiles that function, because the preprocessor removes it. So you need a Windows build with MSVC's \`/fsanitize=address\` that runs the tests calling it. MSVC has no UBSan or TSan, so also move the platform-independent part, such as the length check and the copy, into code outside the \`#ifdef\`. There, the Linux job checks it with ASan and UBSan. The nearest wrong answer is "Linux ASan already covers it". It covers only code that was compiled and run.`,
      },
    ],
    sources: [
      { title: 'cppreference: Undefined behavior', url: 'https://en.cppreference.com/w/cpp/language/ub' },
      { title: 'Clang: UndefinedBehaviorSanitizer', url: 'https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html' },
      { title: 'Clang: ThreadSanitizer', url: 'https://clang.llvm.org/docs/ThreadSanitizer.html' },
    ],
  },
  'memory-invalidation': {
    minutes: 28,
    problem: `An agent writes the archive-expansion step of a scanner. It loops over \`findings\`, and when a finding is an archive, it appends the files inside to the same \`findings\` vector. Small tests pass.

Then, on a folder with many archives, the scanner reports garbage paths or crashes. What changed? With more items, the vector had to grow. When a vector grows, it moves its elements to new memory and frees the old memory. The loop was still holding its place in the old memory, and kept reading from it.

It's an easy bug to miss in review, because nothing in the loop looks wrong. This lesson shows you where to look.`,
    sections: [
      {
        title: 'How a vector grows',
        body: `To see the bug, you need to know how a vector stores things. \`std::vector<T>\` keeps its elements in one contiguous block of heap memory. **Contiguous** means side by side, with no gaps. Two numbers describe that block:

- Its **size** is the number of elements in use.
- Its **capacity** is the number of elements the current block can hold.

\`push_back\` adds an element at the end. If size is less than capacity, it constructs the new element in the next free slot. But what if size equals capacity? There's no room, so the vector **reallocates**:

1. It allocates a bigger block. How much bigger is up to the library, commonly 1.5 or 2 times.
2. It moves or copies the elements into the new block.
3. It destroys the old elements and frees the old block.

Now think about what step 3 means for anything that pointed into the old block. A pointer holds a memory address, and a reference is another name for an object. After a reallocation, every pointer, reference and iterator into the old block refers to freed memory. They are **invalidated**, and using one is undefined behavior.

So what's an iterator? An **iterator** is an object that refers to one element of a container and can step to the next one. For a vector, it's essentially a pointer into the block. \`begin()\` refers to the first element, and \`end()\` to the position just past the last one.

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

Under ASan, the last line reports \`heap-use-after-free\`, \`READ of size 4\`, at that line. The step-through diagram after these sections shows the old block being freed.

Why doesn't this happen in C#? In C++, the elements themselves live in the block. \`int& first = v[0];\` refers into it, so the reference is left behind when the block moves. C#'s \`List<T>\` also moves its elements to a bigger array as it grows. But ordinary C# code can't hold a reference into that array, so nothing is left pointing at the old one.`,
      },
      {
        title: 'Range-for hides the iterators',
        body: `So why does the agent's loop break, when it never mentions an iterator? Because a range-for loop is shorthand for an iterator loop. \`for (auto& x : v) { body }\` works roughly like this:

\`\`\`cpp
auto&& range = v;
for (auto it = range.begin(), end = range.end(); it != end; ++it) {
    auto& x = *it;
    // body
}
\`\`\`

Two pieces of that sketch need a word. \`auto&& range = v;\` just makes \`range\` another name for \`v\`. Don't read this \`&&\` as the rvalue-only reference from the references lesson. When \`&&\` comes right after \`auto\`, it can attach to anything, lvalues included. And \`*it\` follows the iterator to its element, the way \`*p\` follows a pointer.

Look at \`end\`. It's computed once, before the first pass. So if the body calls \`push_back\` on \`v\`, a reallocation leaves \`it\`, \`end\` and \`x\` all pointing into the freed block. And even without a reallocation, \`push_back\` invalidates \`end()\`, which the loop saved. So the loop is wrong either way.

Here's the agent's loop, cut down to a small program, and its ASan report:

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

Let's match the report to the code. The read is \`f.is_archive\` on line 12, on the second pass. The block was freed by the \`push_back\` on line 13, during the first pass.

C++ gives you no error here, only undefined behavior. C# refuses the same thing loudly. Adding to a list or dictionary inside a \`foreach\` loop over it stops with the error "Collection was modified; enumeration operation may not execute."`,
      },
      {
        title: 'Rules for other containers, and safe patterns',
        body: `Every container has its own rules about what an operation invalidates. Here are the ones you'll see most:

| Operation | What it invalidates |
|---|---|
| \`vector\` \`push_back\`, \`emplace_back\`, \`insert\` | Everything, if it reallocates. Otherwise, positions at or after the insertion point, including \`end()\` |
| \`vector::reserve(n)\` with \`n\` above capacity | Everything, because it reallocates |
| \`vector::erase\` | The erased element and everything after it, including \`end()\` |
| \`std::unordered_map\` insert that triggers a rehash | All iterators, but not pointers or references to elements |
| \`std::map\` or \`std::set\` insert | Nothing |
| \`std::map\` or \`std::set\` erase | Only the erased element |
| \`std::deque::push_back\` | All iterators, but not references to elements |

Two words from the table. A **rehash** is when a hash map grows its table of buckets and redistributes its entries. A \`std::deque\` is a container that can grow at both ends, and it keeps its elements in several separate blocks instead of one.

So how do you write the loop safely? The first two patterns below fix it. The last two are related rules, for erasing and for \`reserve\`:

- **An index loop that re-reads \`size()\`.** An index is just a number. It doesn't point into the block, so a reallocation can't leave it dangling. The loop must also finish reading an element before anything can grow the vector. As a bonus, it visits the newly added items, which suits nested archives:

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
- **\`reserve\` up front, but only when you know the final size.** It's a speed optimization, not a guarantee for growth you can't predict. It also doesn't make a range-for that calls \`push_back\` safe, because \`push_back\` still invalidates the saved \`end()\`.`,
      },
    ],
    example: {
      title: 'Fix the archive-expansion loop',
      steps: [
        `Here's the input: \`findings = {a.zip (archive), b.txt}\`, with size 2 and capacity 2. The loop is the range-for from the section above, which calls \`findings.push_back(scan_inner(f))\` for each archive.`,
        `Run it under ASan. On the first pass, \`push_back\` needs a third slot, so it reallocates. Now the loop's iterator, its saved \`end\`, and \`f\` all point into the freed block. On the second pass, reading \`f.is_archive\` gives \`heap-use-after-free\` at line 12, freed at line 13.`,
        `So switch to the index loop that re-reads \`findings.size()\` and finishes reading \`findings[i]\` before calling \`push_back\`. The vector ends as \`a.zip\`, \`b.txt\`, \`a.zip/inner.txt\`, and ASan is silent. The loop also scans the new item, which is what nested archives need.`,
        `What about the close alternative, calling \`findings.reserve(findings.size() * 2)\` before the original loop? In this small test no reallocation happens, so ASan goes quiet. But every \`push_back\` still invalidates the loop's saved \`end\`, and the new items are silently skipped. And a folder with more archives than you reserved for reallocates again. It hides the bug from the test instead of fixing it.`,
      ],
      result: `The index loop never holds an iterator, pointer or reference across a \`push_back\`. So a reallocation can't leave anything dangling, and it processes nested archives too. ASan confirms the fix on an input that does reallocate.`,
    },
    agentMistake: `Erasing has the same trap. Here's an agent's loop that erases inside an iterator loop:

\`\`\`cpp
#include <vector>

struct Session { int id; bool expired; };

void drop_expired(std::vector<Session>& sessions) {
    for (auto it = sessions.begin(); it != sessions.end(); ++it) {
        if (it->expired) sessions.erase(it);   // it is invalid after erase, then ++it uses it
    }
}
\`\`\`

What goes wrong? \`erase\` invalidates \`it\`, and the loop then increments it, which is undefined behavior. In practice, the later elements shift left, so the loop skips the element right after each erased one. And erasing the last element steps \`it\` past \`end()\`, so the loop reads outside the vector.

The fix uses the iterator that \`erase\` returns, or the C++20 one-line form:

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

The \`[](const Session& s) { return s.expired; }\` part is a lambda. A **lambda** is a small unnamed function, like C#'s \`s => s.Expired\`. The whole line removes every session for which the lambda returns \`true\`.

How to catch it in review: look for any \`push_back\`, \`emplace_back\`, \`insert\`, \`erase\`, \`resize\`, \`reserve\` or \`clear\` on a container while a loop, iterator, pointer or reference into the same container is still in use.`,
    verify: `- **ASan** reports \`heap-use-after-free\` when an invalidated vector iterator or reference is used after a reallocation:

\`\`\`bash
g++ -std=c++20 -g -O1 -fsanitize=address -fno-omit-frame-pointer findings.cpp -o findings && ./findings
\`\`\`

- **libstdc++ debug mode** checks iterators directly. libstdc++ is GCC's standard library. Build the whole test with \`-D_GLIBCXX_DEBUG\`, and the range-for example stops with \`Error: attempt to increment a singular iterator.\`
- **MSVC Debug builds** turn on iterator debugging by default, and usually stop at an assertion when an invalidated iterator is used.
- **Test inputs must force growth.** Use enough archives that the vector reallocates during the loop, or the bug may not show up at all.`,
    misconception: {
      claim: `A reference to a vector element stays valid as long as that element isn't erased.`,
      correction: `That sounds reasonable, but any growth can move every element. When \`push_back\` reallocates, all elements move to a new block and the old block is freed. So a reference to an element that was never touched still dangles.

The claim does hold for \`std::map\`, which keeps each element in its own heap node. It doesn't hold for \`std::vector\`.`,
    },
    recap: [
      `A vector reallocates when size reaches capacity, and then every iterator, pointer and reference into it is invalid.`,
      `Range-for saves \`begin\` and \`end\` once, so never change the size of a container inside a range-for over it.`,
      `Use an index loop, a separate vector, or \`erase\` with its returned iterator. Verify with ASan or debug iterators, on inputs that force growth.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `A vector holds 3 elements. You call \`v.reserve(10)\`, then take \`int& r = v[0];\`, then call \`v.push_back(x)\`. Is \`r\` still valid?`,
        answer: `Yes. After \`reserve(10)\` the capacity is at least 10, so adding a fourth element doesn't reallocate, and only \`end()\` is invalidated. A reference taken before the \`reserve\` would be invalid, because \`reserve\` itself reallocated. Don't say "push_back always invalidates everything". It does that only when it has to reallocate.`,
      },
      {
        kind: 'scenario',
        question: `An agent stores \`const Engine* current = &engines[i];\` in a member. Later code calls \`engines.push_back(...)\` when a new engine loads. What do you ask for?`,
        answer: `The stored pointer dangles after any reallocation, so ask for a stable handle instead. One option is to store the index or an engine ID and look it up when needed. Another is to hold the engines as \`std::vector<std::unique_ptr<Engine>>\`. Then only the small pointers move, while the \`Engine\` objects stay where they are. The nearest wrong fix is a large \`reserve\`, which only works until the number of engines passes it.`,
      },
      {
        kind: 'transfer',
        question: `In C#, adding keys to a dictionary inside a \`foreach\` loop over it stops with a "Collection was modified" error. What happens in C++ if you insert into a \`std::unordered_map\` while looping over it, and what's the safe pattern?`,
        answer: `C++ raises no error. If an insert triggers a rehash, every iterator into the map is invalidated, including the loop's own, and continuing the loop is undefined behavior. Pointers and references to existing elements do stay valid, but the loop iterator doesn't. The safe pattern is to collect the new keys in a separate vector during the loop, and insert them after it. You might think it's safe because \`unordered_map\` elements never move. The elements stay put, but the iterators still break.`,
      },
    ],
    sources: [
      { title: 'cppreference: std::vector::push_back', url: 'https://en.cppreference.com/w/cpp/container/vector/push_back' },
      { title: 'cppreference: Containers library (iterator invalidation table)', url: 'https://en.cppreference.com/w/cpp/container' },
      { title: 'cppreference: Range-based for loop', url: 'https://en.cppreference.com/w/cpp/language/range-for' },
    ],
  },
  'memory-11152': {
    minutes: 38,
    problem: `Picture this in an interview. You say that one of your merged AnyPS5 changes cut the memory spent on page bookkeeping by more than half. The interviewer follows up with two questions. Why did one 16 KiB page use to cost about 480 bytes? And what would you have checked if you had reviewed the change yourself?

You shipped it through your AI agent harness, so now you need to explain it without the agent. This lesson gives you the mechanism in your own words: the cost, the change, the tradeoff and the proof.`,
    sections: [
      {
        title: "Words you'll need for this PR",
        body: `This PR comes with its own vocabulary. The rest of the lesson uses these words with exactly these meanings, so come back here whenever one feels unclear.

- The **guest** is the PS5 program that AnyPS5 runs. **Guest memory** is the memory that program believes it has.
- The **host** is the Windows PC running AnyPS5. **Host memory** is the real PC memory that holds guest memory.
- A **page** is the unit AnyPS5 tracks guest memory in, 16 KiB here. One GiB holds 1,073,741,824 ÷ 16,384 = 65,536 pages.
- **Mapping** is making memory visible at an address the program uses. Memory mapped at two addresses shows the same bytes at both.
- **Direct memory** is physical memory a PS5 game allocates from the console's pool, and then maps at addresses of its choice.
- A **resident run** is a range of pages of private direct memory mapped at exactly one address. Private means no other address shows those bytes. It's the common case, and the one the PR made cheap.
- A **shared page** is a page mapped at more than one address.

A few more words come up later, such as the AnyPS5 functions \`demote\` and \`evict\`. Each one is explained where it's first used.`,
      },
      {
        title: 'Where the 480 bytes per page came from',
        body: `Let's start with where the memory went. On Windows, AnyPS5's \`WindowsMappings::Map\` function records every page of guest memory that gets mapped. The common case is a resident run. Before the change, \`Map\` gave each page of such a run five heap objects:

1. a \`View\`, the per-page record of the mapping (128 bytes);
2. a \`SharedPage\`;
3. a \`Physical\`;
4. a node for that \`Physical\` in the \`physical\` map;
5. an aliases buffer, for other addresses the same page is mapped at.

Together they came to about 480 bytes per page. \`SharedPage\` and \`Physical\` are two records of a page's state. For a plain resident page, they held only default values, and the next part of this lesson shows when they're actually needed.

How can five objects cost that much? Because a heap object costs more than its \`sizeof\`. \`sizeof\` is the operator that reports the number of bytes the type itself takes. The extra comes from how heap memory is handed out:

1. Every \`new\` goes through the allocator. The **allocator** is the library code that hands out heap memory. Map nodes and vector buffers go through it too, because they use \`new\` underneath.
2. **Alignment** is a number that an address has to be a multiple of. A general-purpose allocator rounds the size of each request up to a multiple of its alignment, which is 16 bytes on 64-bit Windows.
3. The allocator also keeps some bookkeeping for each block.
4. A map stores each entry in its own heap node. A **node** holds the key and value, plus pointers that link it to other nodes. For \`std::map\`, that's typically three pointers and a small flag on top of your data, all paid once per entry.

So small objects pay a noticeable extra share, and five allocations pay it five times.

Now multiply. Every byte you add per page, you pay 65,536 times per GiB:

| Per-page cost | Per GiB mapped (× 65,536) |
|---|---|
| 1 byte | 64 KiB |
| 8 bytes | 512 KiB |
| A 32-byte object that really uses 48 bytes after rounding and bookkeeping | 3 MiB |
| About 480 bytes (the old design) | About 30 MiB |

The test measured 30.9 MiB of private memory per GiB mapped, which matches this estimate. The last part of this lesson explains private memory, and the worked example below checks the arithmetic.`,
      },
      {
        title: 'The change: keep one object, create the rest when needed',
        body: `So how do you remove most of that? The change rests on one observation. Take a page that is never mapped at a second address, evicted, re-protected or pinned. For that page, the \`SharedPage\`, the \`Physical\` and the aliases buffer held only default values.

Evicting, re-protecting and pinning are AnyPS5 page operations. You'll meet eviction properly in a moment. For the others, you only need to know that a plain resident page has been through none of them.

Here's the key idea. An object that holds only defaults carries no information. So its absence can mean "default".

After the change, a resident page keeps only its \`View\`. Three things make that work:

- **Two small fields move into padding.** The pin count and the compare mark are two small per-page fields. They now sit in bytes inside \`View\` that were already there but unused, so \`View\` stays 128 bytes. Those unused bytes are called padding, and the example below shows where they come from.
- **An index per run replaces a map node per page.** A **section** is the Windows object that holds shareable memory, and \`CreateFileMapping\` creates one. An offset is a position inside a section. Resident runs are now found through a per-run index: a lookup table with one entry per run, searched by section and offset. Here "index" means that table, not a position number like \`v[i]\`. So one entry finds a whole run, instead of one \`physical\` map node for every page.
- **Lazy creation for the rest.** **Lazy creation** means creating an object the first time something needs it. Two AnyPS5 functions now do that creating.

  **\`demote\`** is the AnyPS5 function that turns a resident run into shared pages when the same memory is mapped at a second address. At that moment, it creates the \`SharedPage\` and \`Physical\` for each of the run's pages.

  **\`evict\`** is the AnyPS5 function that runs when a resident run is unmapped. It saves the bytes of pages that hold data, so the direct memory keeps them. It creates a \`Physical\` only for pages that hold data or carry a compare mark.

**Padding** is the unused bytes the compiler inserts so that each member starts at an address that is a multiple of its alignment. For a plain number, the alignment is usually its own size, so an 8-byte integer starts at a multiple of 8. The whole struct's size is also rounded up to a multiple of its largest member's alignment, so that the next element in an array is aligned too.

Here's padding in a small example. The sizes are for common 64-bit targets:

\`\`\`cpp
#include <cstdint>
#include <iostream>

struct A { std::uint64_t addr; std::uint8_t flags; };          // 8 + 1 bytes, padded to 16
struct B { std::uint64_t addr; std::uint8_t flags;
           std::uint8_t pin_count; std::uint16_t mark; };      // 8 + 1 + 1 + 2 = 12, padded to 16
static_assert(sizeof(B) == 16, "new fields must fit in the existing padding");

int main() { std::cout << sizeof(A) << ' ' << sizeof(B) << '\\n'; }   // 16 16
\`\`\`

\`static_assert\` checks a condition at compile time. So a later change that grows the struct fails to build.

And here's lazy creation in general. The names are illustrative, not the AnyPS5 code:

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

\`!physical\` is true while the \`unique_ptr\` is empty. \`*physical\` is the \`Physical\` object it owns. The return type \`Physical&\` hands the caller a reference to that object, so the caller can change it.

Put simply, it's the difference between storing a default entry for every key, and storing only the entries that differ from the default, so that a missing entry means "default".

The tradeoff is real, and you should state it before the interviewer does:

- The common case, private memory mapped once, became cheap.
- The cost moved to the shared case instead of disappearing. When a 1 GiB run becomes shared, \`demote\` creates 65,536 \`SharedPage\` and \`Physical\` pairs at that moment.
- The code now has two representations of a page, and every reader of \`Physical\` must handle "not created yet". That's where new bugs would hide.`,
      },
      {
        title: 'How the test proved it, and how to say it',
        body: `First, what exactly did the test measure? It measured private bytes, which needs two definitions:

- A **process** is one running program.
- **Private bytes** is the memory committed to one process. That's memory Windows has promised to the process, backed by RAM or the page file, and that no other process can share. The **page file** is disk space Windows uses as extra memory.

On Windows, a program can read it from the \`PrivateUsage\` field that \`GetProcessMemoryInfo\` fills in. You can also see it in Process Explorer, in its Private Bytes column. Process Explorer is a free Microsoft tool that lists running programs.

The new test maps 1 GiB. It takes the private bytes the process gained beyond the mapped bytes themselves, and requires less than 16 MiB per GiB.

| Build | Run 1 | Run 2 | Run 3 | Result |
|---|---|---|---|---|
| main (before) | 30.90 MiB/GiB | 30.87 MiB/GiB | 30.92 MiB/GiB | Failed 3 of 3 |
| With the change | 13.40 MiB/GiB | 13.40 MiB/GiB | 13.40 MiB/GiB | Passed 3 of 3 |

That's (30.9 − 13.4) ÷ 30.9 ≈ 57% less. Why is this test design convincing?

- **It failed first.** Running it on main proved it can detect the problem, so its later pass means something.
- **The threshold sits between the two designs.** 16 is far below the old 30.9 and above the new 13.4. So a change that brings back per-page objects fails, while small noise doesn't.
- **Three runs per build** showed that the numbers are stable. The old runs differed by only 0.05 MiB/GiB.

What remains, 13.4 MiB per GiB, is about 214 bytes per page. The 128-byte \`View\` and its allocator overhead are part of it. If you're asked about the rest, say what you know, and offer to check the code instead of guessing.

**How to say it.** Be plain that you built this with an AI coding agent inside your test-first harness. Then show that you understand it. Here's a short version you can say aloud:

> On Windows, AnyPS5 kept five heap objects for every 16 KiB guest page, about 480 bytes per page. In the common private case, most of that state held only default values. Working test-first through my agent harness, I added a test that maps 1 GiB and allows under 16 MiB of bookkeeping per GiB. It failed on main at 30.9 MiB. After the change kept only the 128-byte \`View\` per page, and created the other objects lazily when a page becomes shared or is evicted, it passed at 13.4 MiB.`,
      },
    ],
    example: {
      title: 'Rebuild the numbers an interviewer will ask for',
      steps: [
        `Start with the inputs: a 16 KiB page, 1 GiB mapped, and five heap objects per page before the change. 1 GiB ÷ 16 KiB = 65,536 pages. So the old design made 327,680 heap allocations for every GiB mapped.`,
        `Now the before number. The test measured 30.9 MiB per GiB. 30.9 MiB ÷ 65,536 pages ≈ 494 bytes per page, which matches the estimate of about 480 bytes. A game title that maps 13 GiB would pay 13 × 30.9 ≈ 400 MiB for bookkeeping alone.`,
        `Now the change itself. For a resident page, the \`SharedPage\`, \`Physical\` and aliases buffer held only defaults. So keep the \`View\`, and move the pin count and compare mark into its padding, which keeps it at 128 bytes. Find resident runs through a per-run index, searched by section and offset. And create \`SharedPage\` and \`Physical\` lazily, in \`demote\` and \`evict\`.`,
        `The after number: 13.40 MiB per GiB. That's about 214 bytes per page, and 57% less. The test with its 16 MiB threshold went from failing 3 of 3 runs to passing 3 of 3.`,
        `Why not the close alternative: keep all five objects and make each one smaller? That trims some bytes. But each object is still a separate allocation that gets rounded up and carries bookkeeping, and there are still five per page. The number of objects per page is the multiplier, so removing objects wins. What about a custom pool allocator? A **pool allocator** carves many same-sized blocks out of one large block, so it cuts the per-allocation overhead. But it would still store objects that hold nothing but defaults.`,
      ],
      result: `You can now rebuild the headline numbers from the page size and the object count. You can explain why lazy creation beats shrinking, name the cost that moved to shared mappings, and show how a test that failed first proved the result.`,
    },
    agentMistake: `After a change like this, the risky edits are the next ones. Suppose an agent adds a feature that updates per-page state, and assumes \`Physical\` always exists. The names are illustrative, not the AnyPS5 code:

\`\`\`cpp
void touch(PageRecord& page) {
    page.physical->state = 2;   // physical is empty for a resident page that was never shared
}
\`\`\`

For a resident page, \`physical\` is empty, so this is a null dereference. And if the feature's tests only use shared pages, every test passes.

A second mistake is adding a new per-page field to \`View\` that doesn't fit in the remaining padding. Then \`sizeof(View)\` grows past 128, and the growth is paid 65,536 times per GiB mapped.

How to catch it in review:

- Every access to a lazily created member must go through the accessor that creates it, like \`physical_for_write()\` above, or through a null check. Search the diff for \`->\` on those members.
- Ask for tests that run each operation on a resident page that was never shared, evicted or pinned.
- Guard the size with \`static_assert(sizeof(View) == 128)\`, and keep the memory-per-GiB test in the suite, so it fails if per-page objects come back.`,
    verify: `- **A/B with the same test.** Run the memory test on main and on the branch, three times each, and record MiB per GiB. The change is proven when main fails, the branch passes, and the numbers are stable.
- **One way to read private bytes on Windows.** This is a sketch of the technique, not the AnyPS5 test. \`reinterpret_cast\` tells the compiler to treat the address as the older struct type that the function's signature expects:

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
      claim: `The memory went down because the change made each per-page object smaller.`,
      correction: `No. \`View\` stayed exactly 128 bytes. The saving came from two things: not creating the \`SharedPage\`, \`Physical\`, map node and aliases buffer for resident pages, and finding resident runs through a per-run index instead of per-page map nodes.

The cost also moved to another case. A mapping that becomes shared still pays for its \`SharedPage\` and \`Physical\` objects, at the moment it becomes shared.`,
    },
    recap: [
      `Per-page bookkeeping multiplies by 65,536 per GiB. Every heap object also adds allocator rounding and bookkeeping on top of its own size.`,
      `The change kept only the 128-byte \`View\` for resident pages, moved two fields into its padding, indexed runs by section and offset, and created the other objects lazily in \`demote\` and \`evict\`.`,
      `The cost moved to mappings that become shared. A test that failed first at 30.9 MiB/GiB and then passed at 13.4 MiB/GiB proved the gain.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Why does removing whole heap objects save more than shrinking them?`,
        answer: `Each heap object is a separate allocation. It's rounded up to the allocator's alignment and carries bookkeeping, and the object count is multiplied by 65,536 pages per GiB. So removing the objects removes their size and their per-allocation overhead together. Shrinking fields is the nearest wrong answer. A smaller object is still rounded up and still pays the overhead, and there would still be five per page.`,
      },
      {
        kind: 'scenario',
        question: `A game title maps a 1 GiB run of private direct memory, then maps the same run at a second address. What happens to memory under the new design, and is that a regression?`,
        answer: `The run becomes shared. So \`demote\` creates a \`SharedPage\` and a \`Physical\` for every page, 65,536 pairs at that moment, and the bookkeeping for that mapping rises again. That's not a regression. By design, shared mappings pay for the state they actually need, and private ones pay nothing extra. You'd still want a test or measurement for the shared case, and a check that creating 131,072 objects at once doesn't cause a noticeable pause. Don't say "lazy creation removed the cost". It moved the cost to the case that needs it.`,
      },
      {
        kind: 'transfer',
        question: `An SDK keeps one record for every application it detects on an endpoint. An **endpoint** is a laptop, desktop or server that the SDK runs on. Most records never have a vulnerability attached, but each record holds a full \`VulnInfo\` struct with default values. How would you apply the same idea, and how would you prove it?`,
        answer: `Store vulnerability details only where they exist. For example, use a \`std::unique_ptr<VulnInfo>\` that stays empty until a vulnerability is found, or a separate map keyed by application ID. Prove it the same way as #11152. Write a memory test first, with a threshold per 10,000 records. Show that it fails before the change and passes after. Then add tests for every code path that reads vulnerability info from a record that has none. Shrinking \`VulnInfo\` but keeping one per record isn't enough, because it keeps paying for information that isn't there.`,
      },
    ],
    sources: [
      { title: 'AnyPS5 PR #11152: keep no per-page physical state for resident guest pages on Windows', url: 'https://github.com/boykopovar/AnyPS5/pull/11152' },
      { title: 'cppreference: Object (size, alignment and padding)', url: 'https://en.cppreference.com/w/cpp/language/object' },
      { title: 'Microsoft Learn: PROCESS_MEMORY_COUNTERS_EX', url: 'https://learn.microsoft.com/en-us/windows/win32/api/psapi/ns-psapi-process_memory_counters_ex' },
    ],
  },
};
