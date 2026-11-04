import { z } from 'zod';

export type VisualId =
  | 'build-pipeline' | 'stack-heap' | 'ownership' | 'copy-move' | 'vector-realloc' | 'page-objects'
  | 'vtable' | 'abi-layout' | 'data-race' | 'deadlock' | 'virtual-memory' | 'test-pyramid'
  | 'fake-injection' | 'agent-loop' | 'posture-check' | 'two-pointers';

/**
 * A lesson teaches and is checked; a task is something to do or decide.
 * Explain, spot and verify replace "write from memory": the bar for agent-assisted engineering.
 */
export type InterviewItem = {
  id: string; title: string; kind: 'lesson' | 'task';
  detail?: string; explain?: string; spot?: string; verify?: string; visual?: VisualId;
  /** Planning estimate for a task. A lesson's time comes from the lesson itself. */
  minutes?: number;
};
export type InterviewModule = {
  id: string; label: string; title: string; summary: string; note?: string; items: InterviewItem[];
};

export const interviewModules: InterviewModule[] = [
  { id: 'format', label: 'Day 0', title: 'Find out the interview format',
    summary: 'Ask Hòa or HR before you plan anything else. The answers decide where your hours go.',
    note: 'Assume the live coding round bans AI tools. Do the coding module by hand, even though everything else is at agentic level.',
    items: [
      { id: 'format-rounds', kind: 'task', title: 'Ask how many rounds there are and what each one covers', detail: 'Online test? Live coding? System or test design? English round? Culture fit?' },
      { id: 'format-language', kind: 'task', title: 'Ask which language the coding test uses and whether AI tools are allowed', detail: 'If C++ is required, the coding module becomes your top priority.' },
      { id: 'format-role', kind: 'task', title: 'Ask which role you are applying for: Associate SE, SDET or an agentic team', detail: 'This changes how much weight goes on testing versus C++ internals.' },
      { id: 'format-jd', kind: 'task', title: 'Ask for the job description and a referral link', detail: 'Use the JD wording when you tell your stories.' },
    ] },
  { id: 'foundations', label: 'Module 1', title: 'C++ foundations for a Dart and Python developer',
    summary: 'Everything later assumes you can run a C++ file, read its syntax, build it from several files and debug a crash. Start here.',
    items: [
      { id: 'foundations-setup', kind: 'lesson', title: 'Set up a place to run C++ with sanitizers', explain: 'Why sanitizers need a supported toolchain, and which of Compiler Explorer, WSL or MSVC to use for what.', verify: 'Run a program with a planted out-of-bounds read and see AddressSanitizer report it.' },
      { id: 'foundations-syntax', kind: 'lesson', title: 'C++ for a Dart and Python developer', explain: 'Value semantics, static types, headers vs source files, and where C++ differs from Dart and Python.', spot: 'Code that assumes objects are references, as in Dart or Python.' },
      { id: 'foundations-build', kind: 'lesson', title: 'Compile, link and headers', visual: 'build-pipeline', explain: 'What the preprocessor, compiler and linker each do, and what "undefined reference" means.', verify: 'Read a CMake file and add a test target to it.' },
      { id: 'foundations-debugging', kind: 'lesson', title: 'Debugging: crashes, stack traces and a debugger', explain: 'How to read a stack trace, set a breakpoint and inspect variables.', spot: 'An agent "fixing" a crash without finding which line caused it.', verify: 'Reproduce a crash, find the faulting line in a debugger, then fix it.' },
    ] },
  { id: 'memory', label: 'Module 2', title: 'C++ memory and ownership',
    summary: 'Most real C++ bugs, and most interview questions, come from here. It is also where agents make the most confident mistakes.',
    items: [
      { id: 'memory-lifetime', kind: 'lesson', title: 'Stack vs heap, object lifetime and scope', visual: 'stack-heap', explain: 'When each object is destroyed, and who destroys it.', spot: 'Returning a pointer or reference to a local variable.', verify: 'Run the test under AddressSanitizer.' },
      { id: 'memory-references', kind: 'lesson', title: 'Pointers vs references, and `const` correctness', explain: 'When to pass by value, `const&`, pointer or `&&`.', spot: 'Large objects copied by value in a hot loop, or a missing `const` on a getter.' },
      { id: 'memory-raii', kind: 'lesson', title: 'RAII and smart pointers', visual: 'ownership', explain: '`unique_ptr` for single ownership, `shared_ptr` for shared ownership, `weak_ptr` to break cycles.', spot: 'Raw `new`/`delete`, or two `shared_ptr`s that own each other.', verify: 'Read the sanitizer\'s leak report, or count destructor calls in a unit test.' },
      { id: 'memory-move', kind: 'lesson', title: 'Copy vs move, and the rule of 0/3/5', visual: 'copy-move', explain: 'Why a class that owns a raw resource needs a custom copy and move, or should delete them.', spot: 'Using an object after `std::move`, or a shallow copy of an owned pointer.' },
      { id: 'memory-ub', kind: 'lesson', title: 'Undefined behavior: the core list', explain: 'Out-of-bounds access, use-after-free, dangling references, signed overflow, uninitialized reads, data races.', spot: 'Code that works on your machine but reads past a buffer.', verify: 'Build with warnings plus AddressSanitizer and UndefinedBehaviorSanitizer.' },
      { id: 'memory-invalidation', kind: 'lesson', title: 'Iterator and reference invalidation', visual: 'vector-realloc', explain: '`vector::push_back` can reallocate, so old iterators and pointers become invalid.', spot: 'A container modified inside a range-for over the same container.' },
      { id: 'memory-11152', kind: 'lesson', title: 'Your #11152 PR: five heap objects per page down to one', visual: 'page-objects', explain: 'Why each 16 KiB page cost about 480 bytes, and what the change kept and created lazily.', verify: 'The before/after test: 30.9 vs 13.4 MiB of private memory per GiB mapped.' },
    ] },
  { id: 'language', label: 'Module 3', title: 'C++ language, libraries and ABI',
    summary: 'OESIS is an SDK that other companies compile into their products. Binary compatibility matters as much as correctness.',
    items: [
      { id: 'language-virtual', kind: 'lesson', title: 'Classes, inheritance, virtual functions and the vtable', visual: 'vtable', explain: 'How a virtual call is dispatched at runtime.', spot: 'A base class without a `virtual` destructor that gets deleted through a base pointer.' },
      { id: 'language-stl', kind: 'lesson', title: 'STL containers and their complexity', explain: 'When to use `vector`, `unordered_map`, `map` or `set`, and the cost of insert and lookup for each.', spot: '`std::find` inside a loop, making the code O(n²) when a hash set would do.' },
      { id: 'language-lambdas', kind: 'lesson', title: 'Lambdas and captures', explain: 'Capture by value vs by reference, and when a capture outlives what it refers to.', spot: '`[&]` captured into a callback or thread that runs after the scope ends.' },
      { id: 'language-templates', kind: 'lesson', title: 'Reading templates and their errors', explain: 'Read a simple template and a compiler error from one.', detail: 'At your level, reading them is enough. You do not need to write metaprogramming.' },
      { id: 'language-libraries', kind: 'lesson', title: 'Static vs dynamic libraries', explain: 'How an SDK ships as `.lib`/`.a` or `.dll`/`.so`/`.dylib`, and what happens when an app loads it.' },
      { id: 'language-abi', kind: 'lesson', title: 'ABI and backward compatibility', visual: 'abi-layout', explain: 'Why changing a public struct\'s layout or adding a virtual function breaks apps compiled against the old version.', spot: 'An agent "cleaning up" a public header.', verify: 'Compare struct sizes and offsets between versions with a `static_assert` test.' },
      { id: 'language-errors', kind: 'lesson', title: 'Errors: exceptions vs error codes', explain: 'Why many SDKs return error codes across their public API instead of throwing.', spot: 'An exception thrown across a C API or DLL boundary.' },
    ] },
  { id: 'concurrency', label: 'Module 4', title: 'Concurrency',
    summary: 'Agents write concurrent code that passes once and fails one time in a hundred. Your job is to notice.',
    items: [
      { id: 'concurrency-mutex', kind: 'lesson', title: 'Threads, data races and mutexes', visual: 'data-race', explain: 'What a data race is, why it is undefined behavior, and how a mutex prevents it.', spot: 'Shared state touched from two threads with no lock or atomic.', verify: 'Build with ThreadSanitizer.' },
      { id: 'concurrency-deadlock', kind: 'lesson', title: 'Deadlock and lock ordering', visual: 'deadlock', explain: 'How two locks taken in opposite orders deadlock, and how `std::scoped_lock` avoids it.', spot: 'Nested locks across functions with no fixed order.' },
      { id: 'concurrency-atomic', kind: 'lesson', title: '`std::atomic` and `condition_variable`', explain: 'When an atomic counter is enough, and how to wait for a condition with a predicate.', spot: 'A wait without a predicate, or a flag that is not atomic.' },
      { id: 'concurrency-10655', kind: 'lesson', title: 'Your #10655 PR: hashing pages on several threads', explain: 'Why each thread writes to its own slots, why small imports stay on one thread, and what the measured gain was.' },
      { id: 'concurrency-repeat', kind: 'lesson', title: 'Proving concurrent code: repeat, stress and sanitize', explain: 'Why one passing run proves little, and how to make rare failures show up.', verify: '`ctest --repeat until-fail:100`, ThreadSanitizer and stress loops.' },
    ] },
  { id: 'systems', label: 'Module 5', title: 'OS and systems for an endpoint SDK',
    summary: 'OESIS inspects the machine it runs on. Know where the OS keeps the facts a security check needs.',
    items: [
      { id: 'systems-memory', kind: 'lesson', title: 'Processes, threads, virtual memory and system calls', visual: 'virtual-memory', explain: 'What a process owns, how virtual addresses map to physical pages, and what a system call is.' },
      { id: 'systems-windows', kind: 'lesson', title: 'Windows: registry, services, WMI and privileges', explain: 'Where installed software, service state and security product status live, and who may read them.', detail: 'Practice: "How would you detect whether an antivirus is installed, running and up to date?"' },
      { id: 'systems-unix', kind: 'lesson', title: 'macOS and Linux equivalents', explain: 'launchd and property lists on macOS; systemd and package managers on Linux.' },
      { id: 'systems-permissions', kind: 'lesson', title: 'File systems and permissions', explain: 'Access control lists on Windows, permission bits on Unix, and why admin or root matters for an SDK.' },
      { id: 'systems-network', kind: 'lesson', title: 'Networking basics for security products', explain: 'TCP vs UDP, DNS, TLS and HTTP: enough to talk about VPN and network-access checks.' },
    ] },
  { id: 'testing', label: 'Module 6', title: 'Testing and SDET',
    summary: 'This is the role on the table, and it is already your strongest habit from AnyPS5.',
    items: [
      { id: 'testing-pyramid', kind: 'lesson', title: 'The test pyramid: unit, integration and end-to-end', visual: 'test-pyramid', explain: 'What each kind catches, what each costs, and why not everything should be end-to-end.' },
      { id: 'testing-gtest', kind: 'lesson', title: 'GoogleTest basics', explain: '`TEST`, `TEST_F` with fixtures, `EXPECT_*` vs `ASSERT_*`, parameterized tests.', verify: 'Write 10 tests for a small class yourself, then have an agent write 10 more and review them.' },
      { id: 'testing-mocks', kind: 'lesson', title: 'Mocks, fakes and stubs', visual: 'fake-injection', explain: 'Test code that calls the OS by putting the call behind an interface and injecting a fake.', spot: 'Tests that only check a mock was called, so they pass even when the logic is wrong.' },
      { id: 'testing-design', kind: 'lesson', title: 'Test design techniques', explain: 'Equivalence partitions, boundary values, negative tests, state transitions.' },
      { id: 'testing-flaky', kind: 'lesson', title: 'Flaky tests: causes and fixes', explain: 'Timing, test order, shared state and environment.', detail: 'Use your real examples: #7887 and #7669.' },
      { id: 'testing-mutation', kind: 'lesson', title: 'Coverage vs mutation testing', explain: 'Why 100% coverage can still miss bugs, and how breaking the code on purpose tests the tests.', verify: 'Change one line of the code. A test should fail.' },
      { id: 'testing-ci', kind: 'lesson', title: 'CI pipelines and test matrices', explain: 'Pull request gates, and builds across operating systems, architectures and third-party app versions.' },
      { id: 'testing-howto', kind: 'lesson', title: 'Answering "How would you test this?"', explain: 'A repeatable structure for the most common SDET interview question.', detail: 'Worked on "a function that reports whether Windows Defender real-time protection is on".' },
      { id: 'testing-bug-report', kind: 'lesson', title: 'Writing a bug report developers can act on', explain: 'Steps, expected vs actual, environment, logs and the smallest reproducing case.' },
    ] },
  { id: 'scripting', label: 'Module 7', title: 'Python scripting for test automation',
    summary: 'Hòa said his team works mainly in C++ and scripts. You already know Python; these lessons point it at testing work.',
    items: [
      { id: 'scripting-python', kind: 'lesson', title: 'Scripts that drive programs: subprocess, exit codes, files and JSON', explain: 'Run a program from Python, check its exit code and output, and fail loudly.', spot: 'A script that ignores a non-zero exit code or uses `shell=True` with user input.' },
      { id: 'scripting-pytest', kind: 'lesson', title: 'pytest: tests, fixtures and parametrize', explain: 'How pytest finds tests, shares setup through fixtures, and runs one test over many inputs.' },
      { id: 'scripting-logs', kind: 'lesson', title: 'Parsing logs and summarizing failures', explain: 'Use regular expressions and counters to turn a long log into a short failure report.' },
    ] },
  { id: 'agentic', label: 'Module 8', title: 'Agentic engineering, your edge',
    summary: 'The company is moving toward agentic work. Be the person in the room who has run agents at scale.',
    items: [
      { id: 'agentic-harness', kind: 'lesson', title: 'Your AnyPS5 harness, explained in 2 minutes', visual: 'agent-loop', explain: 'Task selection, context, the test-first rule, verification gates, measurements and evidence in pull requests.' },
      { id: 'agentic-failures', kind: 'lesson', title: 'How coding agents fail, and how to catch each one', explain: 'Invented APIs, weakened assertions, tests that test the mock, oversized diffs, fixes that hide symptoms.' },
      { id: 'agentic-evals', kind: 'lesson', title: 'Evals: measuring whether an agent helps', explain: 'Golden tests, regression sets, pass@k, and where an LLM grading another LLM breaks down.' },
      { id: 'agentic-context', kind: 'lesson', title: 'Context engineering', explain: 'Instruction files, repo maps, small focused tasks and subagents, and why less context often works better.' },
      { id: 'agentic-tools', kind: 'lesson', title: 'Tool use and MCP', explain: 'How an agent calls tools, what the Model Context Protocol standardizes, and how sandboxing limits risk.' },
      { id: 'agentic-security', kind: 'lesson', title: 'Agent security at a security company', explain: 'Prompt injection from untrusted data, leaked secrets and supply-chain risk from generated code.' },
      { id: 'agentic-sdet', kind: 'lesson', title: 'Where agents help an SDET team', explain: 'Generating tests from specs, triaging flaky failures, bisecting regressions and reading logs.' },
      { id: 'agentic-limits', kind: 'lesson', title: 'When not to use an agent', explain: 'Security-critical logic, ABI-sensitive headers, and work that costs more to verify than to write.' },
    ] },
  { id: 'coding', label: 'Module 9', title: 'Coding round, by hand',
    summary: 'The one module without an agent. Learn the pattern, solve the problems yourself, then let an agent review your solution.',
    items: [
      { id: 'coding-basics', kind: 'lesson', title: 'The C++ you must type without help', explain: '`vector`, `unordered_map`, `string`, `sort` with a lambda, range-for, `struct` and reading input.' },
      { id: 'coding-hashing', kind: 'lesson', title: 'Pattern: arrays, strings and hash maps', explain: 'Trade memory for speed by remembering what you have seen.', detail: 'Two Sum, Valid Anagram, Group Anagrams, Top K Frequent Elements, Product of Array Except Self.' },
      { id: 'coding-pointers', kind: 'lesson', title: 'Pattern: two pointers and sliding window', visual: 'two-pointers', explain: 'Move two indexes instead of checking every pair.', detail: 'Valid Palindrome, 3Sum, Longest Substring Without Repeating Characters.' },
      { id: 'coding-stack', kind: 'lesson', title: 'Pattern: stacks and queues', explain: 'Use a stack when the latest unmatched item decides what happens next.', detail: 'Valid Parentheses, Min Stack, Daily Temperatures.' },
      { id: 'coding-lists', kind: 'lesson', title: 'Pattern: linked lists', explain: 'Rewire pointers carefully, and use a fast and a slow pointer.', detail: 'Reverse Linked List, Merge Two Sorted Lists, Linked List Cycle.' },
      { id: 'coding-trees', kind: 'lesson', title: 'Pattern: trees, BFS and DFS', explain: 'Breadth-first with a queue, depth-first with recursion or a stack.', detail: 'Maximum Depth of Binary Tree, Binary Tree Level Order Traversal, Number of Islands.' },
      { id: 'coding-search', kind: 'lesson', title: 'Pattern: binary search', explain: 'Halve the search space while keeping an invariant.', detail: 'Binary Search, Search in Rotated Sorted Array.' },
      { id: 'coding-talk', kind: 'lesson', title: 'Talking through a coding interview', explain: 'Clarify, plan, state complexity, code, then test with edge cases out loud.' },
    ] },
  { id: 'domain', label: 'Module 10', title: 'OPSWAT and the product',
    summary: 'Show that you looked at what they sell and thought about it.',
    items: [
      { id: 'domain-oesis', kind: 'lesson', title: 'What OESIS does: endpoint posture checks', visual: 'posture-check', explain: 'What the SDK detects, who builds on it, and how a posture check decides whether a device may connect.' },
      { id: 'domain-zero-trust', kind: 'lesson', title: 'Zero trust and endpoint compliance', explain: 'Why a network checks the device, not only the user, before letting it in.' },
      { id: 'domain-opinion', kind: 'lesson', title: 'Your opinion: agents in an SDK team', explain: 'One clear, defensible view on where agents fit when the product is an SDK tested across many platforms.' },
      { id: 'domain-careers', kind: 'task', title: 'Read OPSWAT\'s careers and engineering pages', detail: 'Note their values and any wording you can reuse in your answers.' },
    ] },
  { id: 'stories', label: 'Module 11', title: 'Your stories and the CV',
    summary: 'For a fresher, this decides the interview. Learn the method, then prepare each story out loud, in Vietnamese and in English.',
    items: [
      { id: 'stories-method', kind: 'lesson', title: 'How to tell an engineering story', explain: 'Situation, task, action, result, and how to survive three levels of "why?".' },
      { id: 'stories-cv', kind: 'task', minutes: 30, title: 'Fix the CV first', detail: 'Find the source for the ~600 ms → ~100 ms boot-frame claim or change it. Quote the PR counts GitHub shows on the day (105 merged when this was written). Remove any mismatch with the C# you mentioned to Hòa.' },
      { id: 'stories-deep-dive', kind: 'task', minutes: 40, title: 'Prepare an AnyPS5 deep dive on one PR', detail: '#11152 (57% less memory) or #10513 (multi-second presents under frame dumping, worst frame 13.8 s → 92.5 ms). Write the STAR outline and a why ladder from the story lesson, using the #11152 memory lesson or the agentic lesson\'s #10513 example.' },
      { id: 'stories-flaky', kind: 'task', minutes: 20, title: 'Prepare a flaky test you fixed', detail: '#7669 or #7670 from the flaky tests lesson: the symptom, how you measured the cause, the fix.' },
      { id: 'stories-lumist', kind: 'task', minutes: 25, title: 'Prepare Lumist: onboarding completion from 10% to 55%', detail: 'Fill the outline in the story lesson: what you changed, how you measured it, what else changed at the same time.' },
      { id: 'stories-hackathon', kind: 'task', minutes: 20, title: 'Prepare a hackathon story', detail: 'Guardian Palm or CheckVar: your role, a conflict or tradeoff, the result.' },
      { id: 'stories-no-cpp', kind: 'task', minutes: 15, title: 'Prepare: "You don\'t have a C++ background. Why should we hire you?"', detail: 'The honest answer: you deliver through agent harnesses, here are the results, and here is proof you learn fundamentals fast.' },
      { id: 'stories-why', kind: 'task', minutes: 15, title: 'Prepare: "Why OPSWAT, and why this role?"', detail: 'Tie it to agentic work, learning C++ systems properly, and the path from SDET to developer.' },
      { id: 'stories-intro', kind: 'task', minutes: 20, title: 'Prepare a 1-minute self-introduction in English', detail: 'Record yourself once and listen back.' },
      { id: 'stories-questions', kind: 'task', minutes: 10, title: 'Prepare two or three questions to ask them', detail: 'Verification as the bottleneck, ABI safety with agents, and how SDETs grow into developer roles.' },
      { id: 'stories-mock', kind: 'task', minutes: 60, title: 'Run a full mock interview', detail: 'Ask an agent to interview you strictly: three C++ questions, two SDET questions, one coding problem solved by hand, and one story with follow-up "why?" questions. Write down every weak answer and reopen that lesson.' },
    ] },
  { id: 'logistics', label: 'Module 12', title: 'Logistics',
    summary: 'Have these answers ready before anyone asks.',
    items: [
      { id: 'logistics-lumist', kind: 'task', title: 'Decide what happens with Lumist', detail: 'The job is full-time at the office, Monday to Friday, 8 hours a day.' },
      { id: 'logistics-graduation', kind: 'task', title: 'Confirm your graduation timeline', detail: 'Your CV says March 2027. Know what you will say if HR asks about your degree.' },
      { id: 'logistics-start', kind: 'task', title: 'Pick your earliest start date' },
      { id: 'logistics-salary', kind: 'task', title: 'Know your salary expectation range', detail: 'Research fresher and associate SE pay in Ho Chi Minh City so you are not caught off guard.' },
    ] },
];

/** Each day lists exact items; minutes come from the lessons, so the plan cannot drift from the content. */
export const interviewPlan: { day: number; focus: string; itemIds: string[] }[] = [
  { day: 1, focus: 'Ask about the format, get C++ running, and learn how C++ differs from Dart and Python.',
    itemIds: ['format-rounds', 'format-language', 'format-role', 'format-jd', 'foundations-setup', 'foundations-syntax', 'coding-basics'] },
  { day: 2, focus: 'How a program is built and debugged, then the stack and the heap.',
    itemIds: ['foundations-build', 'foundations-debugging', 'memory-lifetime', 'coding-hashing'] },
  { day: 3, focus: 'Ownership: references, smart pointers, copy and move, undefined behavior.',
    itemIds: ['memory-references', 'memory-raii', 'memory-move', 'memory-ub'] },
  { day: 4, focus: 'Finish memory with your own #11152 PR, then start classes and virtual calls.',
    itemIds: ['memory-invalidation', 'memory-11152', 'language-virtual', 'coding-pointers'] },
  { day: 5, focus: 'The standard library, lambdas, templates and how libraries ship.',
    itemIds: ['language-stl', 'language-lambdas', 'language-templates', 'language-libraries', 'coding-stack'] },
  { day: 6, focus: 'ABI and errors at an SDK boundary, then data races and deadlocks. Settle two logistics questions.',
    itemIds: ['language-abi', 'language-errors', 'concurrency-mutex', 'concurrency-deadlock', 'logistics-lumist', 'logistics-graduation'] },
  { day: 7, focus: 'Atomics, your #10655 PR, and how to prove concurrent code works.',
    itemIds: ['concurrency-atomic', 'concurrency-10655', 'concurrency-repeat', 'coding-lists'] },
  { day: 8, focus: 'The SDET core: test levels, GoogleTest, fakes, test design and flaky tests.',
    itemIds: ['testing-pyramid', 'testing-gtest', 'testing-mocks', 'testing-design', 'testing-flaky'] },
  { day: 9, focus: 'Testing the tests, CI, and the most common SDET interview question.',
    itemIds: ['testing-mutation', 'testing-ci', 'testing-howto', 'coding-trees'] },
  { day: 10, focus: 'Bug reports, then Python for test automation.',
    itemIds: ['testing-bug-report', 'scripting-python', 'scripting-pytest', 'scripting-logs', 'coding-search'] },
  { day: 11, focus: 'The operating system facts an endpoint SDK depends on.',
    itemIds: ['systems-memory', 'systems-windows', 'systems-unix', 'systems-permissions', 'systems-network'] },
  { day: 12, focus: 'OPSWAT\'s product, then your agent harness and how agents fail.',
    itemIds: ['domain-oesis', 'domain-zero-trust', 'domain-opinion', 'domain-careers', 'agentic-harness', 'agentic-failures', 'logistics-start', 'logistics-salary'] },
  { day: 13, focus: 'The rest of agentic engineering: evals, context, tools, security, limits.',
    itemIds: ['agentic-evals', 'agentic-context', 'agentic-tools', 'agentic-security', 'agentic-sdet', 'agentic-limits'] },
  { day: 14, focus: 'Learn the story method, fix the CV, and prepare your strongest technical stories.',
    itemIds: ['stories-method', 'stories-cv', 'stories-deep-dive', 'stories-flaky', 'coding-talk'] },
  { day: 15, focus: 'Finish your stories, then a full mock interview.',
    itemIds: ['stories-lumist', 'stories-hackathon', 'stories-no-cpp', 'stories-why', 'stories-intro', 'stories-questions', 'stories-mock'] },
];

export const interviewDrills: { title: string; detail: string }[] = [
  { title: 'Planted-bug review', detail: 'Ask an agent: "Write a 40-line C++ class with one subtle bug about [topic]. Don\'t tell me where." Find it, then check your answer.' },
  { title: 'Explain it back', detail: '"Ask me 5 interview questions on [topic], one at a time, and grade each answer strictly." Answer out loud before typing.' },
  { title: 'Test first', detail: 'Give an agent a function spec. Write the GoogleTest cases yourself, let it implement, then break one line and confirm a test fails.' },
  { title: 'Why, three times', detail: 'Pick one of your PRs. Ask an agent to play a senior C++ interviewer who keeps asking "why" until you cannot answer. Study that gap.' },
];

export const interviewResources: { url: string; title: string; detail: string }[] = [
  { url: 'https://godbolt.org', title: 'Compiler Explorer', detail: 'Run C++ in the browser, with sanitizers. The fastest way to try every example here.' },
  { url: 'https://www.learncpp.com', title: 'learncpp.com', detail: 'Free, clear C++ course for anything a lesson leaves you curious about.' },
  { url: 'https://en.cppreference.com', title: 'cppreference', detail: 'Reference for the STL, smart pointers and threads.' },
  { url: 'https://google.github.io/googletest/primer.html', title: 'GoogleTest Primer', detail: 'The official introduction to C++ tests.' },
  { url: 'https://docs.pytest.org/en/stable/getting-started.html', title: 'pytest: Get started', detail: 'Official introduction to Python tests.' },
  { url: 'https://neetcode.io/practice', title: 'NeetCode', detail: 'The problem list for module 9.' },
  { url: 'https://www.opswat.com/products/oesis-framework', title: 'OPSWAT OESIS', detail: 'The product page Hòa sent you.' },
  { url: 'https://github.com/boykopovar/AnyPS5/pulls?q=author%3Athuanquang', title: 'Your AnyPS5 pull requests', detail: 'Pick your deep-dive PRs here.' },
];

export const interviewItems = interviewModules.flatMap(module => module.items);
export const interviewItemIds = interviewItems.map(item => item.id);

export const interviewProgressSchema = z.object({
  checked: z.array(z.string().regex(/^[a-z0-9-]{1,64}$/u)).max(400),
});
export type InterviewProgress = z.infer<typeof interviewProgressSchema>;
