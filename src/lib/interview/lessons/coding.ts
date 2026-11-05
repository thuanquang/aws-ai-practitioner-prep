import type { InterviewLessonSet } from '../lesson-types';

/**
 * Module 9, "Coding round, by hand": a C++ survival kit, six patterns with a worked
 * problem each, and how to talk through the round. All C++ targets C++17.
 */
export const codingLessons: InterviewLessonSet = {
  'coding-basics': {
    minutes: 42,
    problem: `Picture the OPSWAT coding round. You may get a plain editor with no autocomplete and no AI tool, just you and C++. That's when small things stall you. Which \`#include\` does \`vector\` need? How do you read the input? Why did \`v.size() - 1\` suddenly turn into a huge number?

This lesson is part 1 of 2, and it covers what almost every problem needs: the program skeleton, \`vector\`, \`string\`, loops, \`struct\` and \`sort\`. It also covers Big-O, which is how you say whether a solution is fast enough. Part 2 adds hash maps, hash sets and priority queues.`,
    sections: [
      {
        title: 'The skeleton every program starts from',
        body: `Let's start with the lines at the top of every solution. Each \`#include\` line makes one part of the **standard library** visible to your program. The standard library is the ready-made code that ships with every C++ compiler. Each part of it lives in its own file, called a **header**, such as \`<vector>\`.

What happens if you forget one? g++ stops with an error such as "'vector' was not declared in this scope". So it pays to know which header each tool lives in. These four cover this lesson, and part 2 adds the ones for hash maps and priority queues.

\`\`\`cpp
#include <iostream>    // cin (read input) and cout (print output)
#include <vector>      // vector: an array that can grow, like C#'s List<T>
#include <string>      // string: text that you can change
#include <algorithm>   // sort, reverse, max, min
using namespace std;

int main() {                         // the program starts here
    int n;
    cin >> n;                        // read one integer, skipping spaces and newlines
    vector<int> nums(n);             // n zeros
    for (int i = 0; i < n; i++) cin >> nums[i];
    long long total = 0;             // long long: an integer of at least 64 bits
    for (int x : nums) total += x;   // runs once for each x in nums
    cout << total << '\\n';           // print the total, then a line break
    return 0;                        // 0 tells the system "finished without an error"
}
\`\`\`

Let's trace it once. With the input \`3 1 2 3\`, the program reads n = 3, then the numbers 1, 2 and 3, and prints 6.

**Why \`using namespace std;\`?** It lets you write \`vector\` instead of \`std::vector\`. Production code avoids it, especially in header files. The reason is that it pulls in hundreds of names, and one of them can clash with yours, such as a function you call \`count\`.

In an interview, though, it saves typing. Say once, "In production I would write \`std::\`", and follow the interviewer if they prefer \`std::\`. You may also see \`#include <bits/stdc++.h>\`, which includes everything at once. It only works with GCC, so list the headers yourself.

**Reading input.** A few patterns cover most problems:

- \`cin >> x\` reads one value and stops at whitespace. **Whitespace** means a space, a tab or a line break.
- \`while (cin >> x)\` keeps reading until the input ends.
- \`getline(cin, line)\` reads a whole line.

Here's the one catch. After \`cin >> n\`, the line break that followed n is still waiting to be read. So call \`cin.ignore()\` once before the first \`getline\`, or that \`getline\` reads an empty line.`,
      },
      {
        title: 'Everyday tools: `vector`, `string`, loops, `struct` and `sort`',
        body: `Most interview problems hand you a list of numbers or a piece of text. In C++ those live in a \`vector\` and a \`string\`.

A **vector** holds elements of one type in a row, numbered from 0. It grows when you add to the end, much like C#'s \`List<T>\`. A **string** is a row of characters, and it works much the same way.

\`\`\`cpp
vector<int> v;                 // an empty vector of ints
v.push_back(3);                // add 3 at the end: v is [3]
v.push_back(5);                // v is [3, 5]
int n = v.size();              // 2; size() is unsigned (see the traps), so store it in an int
int first = v[0];              // 3: v[i] is the element at index i, counting from 0
int last = v.back();           // 5, the last element; call back() only when v is not empty
vector<int> zeros(4, 0);       // [0, 0, 0, 0]: four copies of 0
vector<vector<int>> grid(3, vector<int>(4, 0));  // 3 rows of 4 zeros
grid[1][2] = 7;                // row 1, column 2

string s = "hello";
s += '!';                      // s is now "hello!"; a C++ string changes in place
char c = s[1];                 // 'e': a char is a small integer code for one character
string part = s.substr(1, 3);  // "ell": start at index 1, take 3 characters
int letter = c - 'a';          // 4: the position of 'e' in the alphabet, counting from 0
string t = to_string(42);      // the number 42 as the text "42"
int k = stoi("42");            // the text "42" as the number 42
\`\`\`

Here's a trap that catches almost everyone once: single and double quotes mean different things. \`'a'\` in single quotes is one \`char\`. \`"a"\` in double quotes is a \`string\`. So \`s[0] == "h"\` does not compile, because \`s[0]\` is a \`char\` and \`"h"\` is not. Write \`s[0] == 'h'\`.

That \`char\` being a small number turns out to be handy. \`c - 'a'\` gives 0 for 'a', up to 25 for 'z'. So an array of 26 zeros, \`int count[26] = {};\`, can count lowercase letters, and \`count[c - 'a']++\` adds one to the right slot.

**Loops.** Two kinds of loop cover almost everything:

\`\`\`cpp
vector<string> words = {"pear", "fig"};
for (int i = 0; i < n; i++) cout << v[i] << ' ';   // index loop: use it when you need i
for (int x : v) cout << x << ' ';                  // range-for: x is a copy of each element
for (auto& w : words) w += "!";                    // auto& is a reference: changes the real strings
for (const auto& w : words) cout << w << ' ';      // read-only reference: no copy of each string
\`\`\`

The second kind is a **range-for** loop. It runs once for each element, and you don't manage an index. Two small symbols change what it does:

- \`auto\` lets the compiler work out the type for you.
- \`&\` makes a **reference**. A reference is another name for the same object, not a copy of it.

So why does the \`&\` matter? Without it, each step works on a copy. Your changes go to the copy and are lost, and every string gets copied, which costs time. For small types like \`int\`, a copy is fine.

Function parameters follow the same rule:

- \`vector<int> nums\` copies the whole vector on every call.
- \`const vector<int>& nums\` reads the caller's vector without copying.
- \`vector<int>& nums\` can change the caller's vector.

**Structs.** A **struct** groups named fields into one type. If you've used a C# \`struct\`, this one behaves the same way when you assign it: you get a separate copy. In C++ a \`class\` copies on assignment too. That's different from a C# class, where assignment gives two names for one object.

\`\`\`cpp
struct Point {                 // a small type that groups two fields
    int x;
    int y;
};                             // the semicolon after a struct is required

Point a = {3, 1};              // braces set x and y in order
Point b = a;                   // b is a separate copy
b.x = 99;                      // a.x is still 3
vector<Point> pts = {{3, 1}, {1, 2}};   // pts[1].x is 1
\`\`\`

**Sorting.** \`sort\` from \`<algorithm>\` puts a vector in ascending order, smallest first:

\`\`\`cpp
vector<int> nums = {5, 1, 4};
sort(nums.begin(), nums.end());          // [1, 4, 5]
vector<string> names = {"pear", "Fig", "apple"};
sort(names.begin(), names.end());        // ["Fig", "apple", "pear"]
\`\`\`

What are \`begin()\` and \`end()\`? \`nums.begin()\` marks the first element, and \`nums.end()\` marks the position just past the last one. Together they mean "the whole vector". A marker like this is called an **iterator**, and part 2 explains them properly.

Now look at the names. Why does "Fig" come before "apple"? Strings compare by character code, and every uppercase letter has a smaller code than every lowercase one.

And what about sorting the \`Point\`s from before? \`sort(pts.begin(), pts.end())\` does not compile ("no match for 'operator<'"). C++ doesn't know which of two \`Point\`s comes first, and it won't guess. Part 2 shows how to give \`sort\` your own rule.`,
      },
      {
        title: 'Big-O: is it fast enough?',
        body: `Before you write any code, the interviewer will often ask how fast your idea is. Big-O is the shared language for that answer.

**Big-O** notation describes how the number of steps a program takes grows with the size of its input. We call that size n. A step is one simple operation, such as a comparison or an addition.

Big-O keeps only the fastest-growing part and drops constant factors, so 3n + 5 steps is written O(n). Why drop them? Because Big-O is about growth. Whether it's 3n or n, doubling the input roughly doubles the work.

You'll hear two more names for the same idea. **Time complexity** is this step count for running time. **Space complexity** is the same idea applied to extra memory: how the memory you need grows with n.

Here's what each common class means for n = 1,000,000:

| Big-O | Name | Roughly how many steps | Typical example |
|---|---|---|---|
| O(1) | constant | a few, whatever n is | read \`v[i]\` |
| O(log n) | logarithmic | 20, because you can halve a million only about 20 times | binary search, which halves a sorted range at every step |
| O(n) | linear | 1,000,000, one per item | one loop over the input |
| O(n log n) | n log n | 20,000,000 | sorting |
| O(n²) | quadratic | 1,000,000,000,000, one per pair | two nested loops over the input |

How does that turn into seconds? A simple C++ loop does very roughly 100 million steps per second. At that speed, O(n log n) here takes a fraction of a second, and O(n²) takes hours.

When parts of a program run one after another, the slowest part decides. Sorting, O(n log n), followed by one loop, O(n), is O(n log n) in total.

And here's what this lesson's operations cost, for a vector or string of n items:

| Operation | Cost |
|---|---|
| \`v[i]\`, \`v.back()\`, \`v.size()\` | O(1) |
| \`v.push_back(x)\`, \`s += c\` | O(1) on average: now and then the vector moves to a bigger block of memory, which copies every element once |
| \`v.erase(v.begin())\`, copying a whole vector | O(n): every element shifts or is copied |
| \`sort(v.begin(), v.end())\` | O(n log n) comparisons |`,
      },
      {
        title: 'Traps that compile and run',
        body: `This is the part of C++ that hurts most at first. Many languages stop the mistakes below with an error message. In C#, for example, an index outside a list throws an exception, and reading a local variable before you assign it is a compile error. C++ compiles these mistakes, runs them, and often gives a plausible wrong answer.

Words you'll need for the table:

- **Undefined behavior** means the C++ standard sets no rule for what happens. The program may crash, give a wrong answer, or seem to work.
- An **unsigned** type is a whole-number type that cannot be negative.
- A **cast** converts a value to another type. \`(long long)a\` converts \`a\` to \`long long\` first, so the multiplication happens in 64 bits. \`(int)v.size()\` converts the other way.

| You might expect | What C++ does | Write this instead |
|---|---|---|
| an index outside the array stops the program with an error | \`v[i]\` has no bounds check; \`v[-1]\` or \`v[n]\` reads outside the vector (undefined behavior) | check \`0 <= i && i < n\`; \`v.back()\` for the last item; while debugging, \`v.at(i)\`, which throws \`std::out_of_range\` |
| size minus 1 is -1 for an empty list | \`v.size()\` is \`size_t\`, which is unsigned, so \`v.size() - 1\` wraps to 18446744073709551615 | \`int n = v.size();\`, then \`n - 1\` |
| a big result is still correct | \`int\` stops at 2,147,483,647; going past it is undefined behavior | \`long long\` (at least 64 bits; plain \`long\` is only 32 bits with Microsoft's compiler), and cast before multiplying: \`(long long)a * b\` |
| \`b = a\` gives two names for one list | \`vector<int> b = a;\` copies every element, and so does a \`vector<int>\` or \`string\` parameter | \`const vector<int>&\` and \`const string&\` parameters |
| a new variable starts at 0 | a local \`int sum;\` holds garbage, whatever bits were left in that memory | \`int sum = 0;\` |

Two smaller surprises:

- Integer division rounds toward zero. \`-7 / 2\` is -3, and \`-7 % 2\` is -1, because the result of \`%\` takes the sign of the left number. Write \`7 / 2.0\` to get 3.5.
- \`s.substr(start, length)\` takes a start and a length, not an end index. When the length runs past the end, it stops there. So with \`s\` holding "hello", \`s.substr(3, 10)\` is "lo".

Let's watch the size trap in a real loop. With an empty \`v\`, the loop \`for (int i = 0; i < v.size() - 1; i++)\` runs anyway. Why? \`i\` is compared with a huge unsigned number, so the condition is true, and \`v[0]\` reads memory that does not exist.

Can the compiler warn you? Yes, if you ask it to. \`-Wall\` is the g++ option that turns on the common warnings, and with it g++ warns about the signed and unsigned comparison. This module writes \`int n = v.size();\` so the problem never comes up.`,
      },
    ],
    example: {
      title: 'Sort words and find the longest',
      steps: [
        `**Plan in plain words first.** Here's the task. Read n, then n words. Print the words in alphabetical order, then the longest one. If two words are equally long, keep the one that comes first in that order.

The plan: read the words into a \`vector<string>\` and sort it with the default order. Then walk it once with an index loop, printing each word and remembering the longest so far. Sorting is O(n log n) comparisons and the loop is O(n), so the whole program is O(n log n).`,
        `**Write the C++.**
\`\`\`cpp
#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<string> words(n);                 // n empty strings
    for (auto& w : words) cin >> w;          // & so cin fills the real elements

    sort(words.begin(), words.end());        // default order: by character code, A to Z

    string longest = "";                     // the longest word seen so far
    for (int i = 0; i < n; i++) {
        cout << words[i] << '\\n';
        if (words[i].size() > longest.size()) longest = words[i];  // > keeps the first of equal lengths
    }
    cout << "longest: " << longest << '\\n';
    return 0;
}
\`\`\``,
        `**Run it.** Feed it \`5\`, then \`pear fig banana apple kiwi\`. After \`sort\`, \`words\` is apple, banana, fig, kiwi, pear, and the loop prints each word in that order. Meanwhile \`longest\` becomes "apple" (5 letters), then "banana" (6). No later word is longer than 6, so "banana" stays.`,
        `**Try the close alternative.** Now drop the \`&\` from the input loop: \`for (auto w : words) cin >> w;\`. What changes? Each word goes into a copy, and the copy is thrown away at the end of the step. So \`words\` stays five empty strings. The program prints five empty lines and then \`longest: \` with nothing after it.

Here's the uncomfortable part: it compiles without a warning, even with \`-Wall -Wextra\`. \`-Wextra\` is a g++ option that adds more warnings on top of \`-Wall\`. So the compiler won't catch this for you. You have to read the loop.`,
      ],
      result: `The program prints \`apple\`, \`banana\`, \`fig\`, \`kiwi\` and \`pear\` on separate lines, then \`longest: banana\`. Two small symbols carry the whole result. The \`&\` in the input loop is what makes \`cin\` fill the vector itself. And \`>\` instead of \`>=\` keeps the first of two equally long words.`,
    },
    agentMistake: `Once you've written a solution by hand, an agent makes a useful reviewer. Ask it to find problems, not to fix them, so you keep your own solution and learn what was wrong with it. Paste your code and ask, "Find bugs and undefined behavior. Do not rewrite it." Then ask it for edge-case inputs: empty input, one element, the largest allowed values.

It works the other way too. When an agent writes the code, look for traps that compile and pass small tests:

\`\`\`cpp
for (int i = 0; i < v.size() - 1; i++) { /* ... */ } // runs on an empty v and reads v[0]
int total = 0;                                      // overflows once the sum passes about 2.1 billion
for (auto w : words) cin >> w;                      // fills copies; words stays empty
int solve(vector<int> nums) { /* ... */ }           // copies the whole vector on every call
\`\`\`

Also look for hidden O(n²) work. \`v.erase(v.begin())\` in a loop shifts every remaining element each time, so a loop that looks O(n) is really O(n²).`,
    verify: `How do you prove a function works without a test framework? Put checks in \`main\` with \`assert\` from \`<cassert>\`. If a check is false, the program stops and prints the failing line.

\`\`\`cpp
#include <cassert>
#include <iostream>
#include <vector>
using namespace std;

long long sumOf(const vector<int>& v) {
    long long total = 0;
    for (int x : v) total += x;
    return total;
}

int main() {
    assert(sumOf({}) == 0);                                   // empty input: {} is an empty vector
    assert(sumOf({5}) == 5);                                  // one element
    assert(sumOf({2000000000, 2000000000}) == 4000000000LL);  // past the int limit; LL makes it a long long
    cout << "all tests passed\\n";
}
\`\`\`

Notice what the three checks cover: empty input, one element, and a sum past the \`int\` limit. Those are the same edge cases you asked the agent for.

To run it, open Compiler Explorer at https://godbolt.org, pick an x86-64 gcc compiler, set the options \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\`, and turn on "Execute the code" in the Output menu.

Notice \`-std=c++17\`. The setup lesson used \`-std=c++20\`, but the editor in a coding round may only accept C++17, so this module practices with the older version.

You met sanitizers in the setup lesson: extra checks the compiler builds into your program. \`address\` and \`undefined\` are the same two you used there. With them on, most out-of-bounds reads stop the program with a report. A signed \`int\` overflow is different: it prints a "runtime error" line but keeps running, unless you also add \`-fno-sanitize-recover=undefined\`. So read the whole output, not only the last line.`,
    misconception: {
      claim: `A function with two loops over the input is O(n²).`,
      correction: `Only loops *inside* each other multiply. Two loops one after the other take n + n = 2n steps. That's O(n), because Big-O drops the constant 2.

A loop inside a loop is different. The inner loop runs over all n items for each outer item, so it takes n × n steps, which is O(n²). So don't count how many times the word \`for\` appears. Count how many times the innermost line runs.`,
    },
    recap: [
      `Big-O counts how the number of steps grows with the input. For a million items, O(log n) is about 20 steps, O(n) a million, and O(n²) a trillion, which is far too slow.`,
      `\`vector\` and \`string\` are indexed from 0 with no bounds check, and \`sort(v.begin(), v.end())\` orders them smallest first.`,
      `Store sizes in a signed \`int n = v.size();\`, and use \`long long\` for sums and products that can pass about 2.1 billion.`,
      `Write \`auto&\` to change elements in a loop, and \`const auto&\` or \`const vector<int>&\` to read without copying.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `What does this print on a 64-bit machine, and why?

\`\`\`cpp
vector<int> v;
cout << v.size() - 1;
\`\`\``,
        answer: `It prints 18446744073709551615. \`v.size()\` returns \`size_t\`, and on a 64-bit machine that's an unsigned 64-bit type. It cannot hold -1, so 0 - 1 wraps around to its largest value. If you said -1, you were thinking of a signed type: that's what \`int n = v.size();\` and then \`n - 1\` gives.`,
      },
      {
        kind: 'scenario',
        question: `You sum 100,000 values, each up to 1,000,000, with \`int total = 0; for (int x : nums) total += x;\`. Some tests print negative totals. What happened, and what is the smallest correct fix?`,
        answer: `The total can reach 100 billion. That's far above the \`int\` limit of about 2.1 billion, so it overflows, and in practice the value wraps to a negative number.

The smallest fix is to declare \`long long total = 0;\`. Each \`x\` is converted to \`long long\` before the addition, so \`x\` can stay an \`int\`. A tempting fix that doesn't work is \`unsigned int total\`. Its limit, about 4.3 billion, is still too small, and it wraps silently instead of going negative, so the bug just gets harder to spot.`,
      },
      {
        kind: 'transfer',
        question: `Using only this lesson, with no hash map yet, how can you tell whether a \`vector<int> nums\` contains any value twice? Sketch the code, give its cost, and compare it with checking every pair.`,
        answer: `Sort, then compare neighbors. Why does that work? After sorting, equal values sit next to each other, so one pass finds them.

\`\`\`cpp
bool hasDuplicate(vector<int> nums) {        // a copy on purpose: the caller's order is kept
    sort(nums.begin(), nums.end());
    int n = nums.size();
    for (int i = 0; i + 1 < n; i++) {
        if (nums[i] == nums[i + 1]) return true;
    }
    return false;
}
\`\`\`

Sorting is O(n log n) and the loop is O(n), so the total is O(n log n). That's about 20 million steps for a million values. Checking every pair is about n²/2 comparisons, which is half a trillion.

One more detail: the condition \`i + 1 < n\` with a signed \`n\` is safe on an empty vector. The version you might write first, \`i < nums.size() - 1\`, wraps to a huge number when \`nums\` is empty and reads outside the vector.`,
      },
    ],
    sources: [
      { title: 'cppreference: std::vector', url: 'https://en.cppreference.com/w/cpp/container/vector' },
      { title: 'cppreference: std::basic_string', url: 'https://en.cppreference.com/w/cpp/string/basic_string' },
      { title: 'cppreference: std::sort', url: 'https://en.cppreference.com/w/cpp/algorithm/sort' },
    ],
  },
  'coding-containers': {
    minutes: 38,
    problem: `Imagine a scan log with a million lines, one file hash per line. A **file hash** is a short fingerprint computed from a file's contents, so identical files get the same hash. You must print each distinct hash with how often it appears, most frequent first.

With only a \`vector\`, how do you know whether a hash was already counted? You scan everything stored so far. Each new hash is compared with every distinct hash before it, so with a million distinct hashes that adds up to about 500 billion comparisons.

This lesson, part 2 of 2, adds the containers built for this job. A hash map finds a key in a few steps, however many keys it holds. A priority queue always hands you the largest item. You'll also see how to walk through a container, how to sort by your own rule, and what each operation costs.`,
    sections: [
      {
        title: 'Hash maps and hash sets: find anything in a few steps',
        body: `First, two more headers: \`#include <unordered_map>\` and \`#include <unordered_set>\`.

So what is a hash map? A **hash map** stores key-value pairs, such as a word and its count. It finds the value for a key in O(1) time on average. In plain words, it takes about the same few steps whether it holds ten keys or ten million. C++ calls it \`unordered_map<Key, Value>\`.

A **hash set** stores only keys. It answers "have I seen this before?" just as fast. C++ calls it \`unordered_set<Key>\`. How both manage this inside is the topic of the hashing lesson. For now, let's use them:

\`\`\`cpp
unordered_map<string, int> freq;        // a hash map from word to count, empty at first
freq["apple"]++;                        // "apple" is missing: it is created with 0, then becomes 1
freq["apple"]++;                        // now 2
bool hasPear = freq.count("pear") > 0;  // false: count returns 1 if the key is there, 0 if not
int keys = freq.size();                 // 1: only "apple" is stored

unordered_set<int> seen;                // a hash set of ints, empty at first
seen.insert(4);                         // add 4; inserting 4 again changes nothing
bool hasFour = seen.count(4) > 0;       // true
seen.erase(4);                          // remove 4

pair<string, int> p = {"apple", 2};     // two values in one object: p.first and p.second
\`\`\`

Three things in that code deserve a closer look.

**\`freq[key]\` creates missing keys.** Those square brackets are called \`operator[]\`. When the key is missing, \`operator[]\` **inserts** it with a default value: 0 for numbers and \`""\` for strings. That's handy for counting, because \`freq["apple"]++\` just works on a new word. C#'s \`Dictionary\` does the opposite here: reading a missing key throws.

But it's a bug when you only wanted to check, because \`if (freq["pear"] > 0)\` adds "pear" to the map. To check, use \`count\`, or \`find\` from the next section. You may also see \`freq.contains("pear")\`. It needs C++20, and the interview's editor may compile as C++17, so don't rely on it.

**\`unordered_map\` keeps no order.** Printing it can list the keys in any order. If you need sorted keys, \`map\` from the header \`<map>\` keeps them sorted. The price is O(log n) per operation instead of O(1) on average.

**Each entry is a pair.** A **pair** holds two values, possibly of different types. \`p.first\` is the first and \`p.second\` is the second. Every entry of a map is a pair of key and value.`,
      },
      {
        title: 'Iterators: bookmarks into a container',
        body: `Part 1 used \`v.begin()\` and \`v.end()\` without really explaining them. Maps need them, so let's do that now.

An **iterator** marks one position in a container, like a bookmark. \`v.begin()\` is the position of the first element, and \`v.end()\` is the position just past the last one.

\`\`\`cpp
vector<int> v = {4, 8, 15};
auto it = v.begin();           // an iterator to the first element
cout << *it << '\\n';           // 4: *it is the element the iterator points at
++it;                          // move to the next element
cout << *it << '\\n';           // 8
// v.end() is the position just past the last element, so *v.end() is never valid

auto found = freq.find("apple");        // an iterator to the entry, or freq.end() if missing
if (found != freq.end()) cout << found->first << ' ' << found->second << '\\n';  // apple 2
for (const auto& [key, value] : freq) cout << key << ' ' << value << '\\n';     // every entry, in any order
vector<pair<string, int>> items(freq.begin(), freq.end());  // copy every entry into a vector
\`\`\`

Let's go through what that code shows.

- **A range stops before \`end()\`.** \`begin()\` and \`end()\` describe a range that includes the first position and stops just before \`end()\`. That's why \`sort(v.begin(), v.end())\` sorts the whole vector, and \`sort(v.begin(), v.begin() + 2)\` sorts only the first two elements.
- **\`end()\` also means "not found".** \`find\` returns it when the key is missing. Never read through \`end()\`, because no element is there.
- **A map's element is a pair.** For a map, the element at an iterator is a key-value pair. \`found->first\` is the key and \`found->second\` is the value. The arrow \`->\` reads a member of the element the iterator points at. Why use \`find\` rather than \`count\`? \`find\` takes one lookup and also gives you the value, so it's the usual way to check and then read.
- **\`[key, value]\` names both parts.** \`const auto& [key, value]\` is a **structured binding**. It gives a name to each part of the pair, so you don't have to write \`entry.first\` and \`entry.second\`. Structured bindings arrived in C++17.
- **A vector can be built from a range.** \`items(freq.begin(), freq.end())\` copies every entry into a new vector. You'll need this to sort a hash map's contents, because the map itself keeps no order that you could sort.`,
      },
      {
        title: 'Sorting by your own rule',
        body: `Remember the two limits from part 1? \`sort\` only knew the default order, smallest first. And \`sort(pts.begin(), pts.end())\` did not compile, because C++ cannot tell which of two \`Point\`s comes first. Both limits have the same fix: give \`sort\` a third argument, a small function that compares two elements.

\`\`\`cpp
sort(v.begin(), v.end(), [](int a, int b) { return a > b; });  // descending: 15, 8, 4

sort(pts.begin(), pts.end(), [](const Point& a, const Point& b) {   // Point from part 1
    if (a.x != b.x) return a.x < b.x;    // x ascending
    return a.y > b.y;                    // ties: y descending
});
\`\`\`

Words you'll need:

- A **lambda** is an unnamed function written right where it is used. \`[](int a, int b) { return a > b; }\` is one. The \`[]\` lists the outside variables the lambda may use, and empty means none.
- A **comparator** is a function that answers one question with \`true\` or \`false\`: "should \`a\` come before \`b\`?" Given to \`sort\`, the lambda above is a comparator. \`return a > b;\` means "bigger first", so the vector ends in descending order.

Here's the rule that trips up almost everyone: the comparator must return \`false\` when \`a\` and \`b\` are equal. Writing \`<=\` instead of \`<\` breaks that rule, and that's undefined behavior. As in part 1, that means the C++ standard sets no rule for what happens. The program may crash, sort wrongly, or seem to work. Seeming to work is the worst case, because your small tests pass.

If you've written comparers in C#, you know they return a number: negative, zero or positive. Drop that habit here. \`return b - a;\` compiles without a warning, even with \`-Wall -Wextra\`. But C++ turns every nonzero number into \`true\`. So for two different values, it says "yes, \`a\` comes first" and also "yes, \`b\` comes first". That breaks a second rule: a comparator may never answer "yes" in both orders. It's undefined behavior too. On \`{3, 1, 2}\` it produced \`2 1 3\`.`,
      },
      {
        title: 'Priority queues, and what each operation costs',
        body: `A normal queue serves whoever came first. Sometimes you want the most urgent item instead, such as the largest file. A **priority queue** does that: it hands out the most urgent item first instead of the oldest. It needs \`#include <queue>\`, plus \`#include <functional>\` for \`greater\`.

\`\`\`cpp
priority_queue<int> maxHeap;             // the largest value is on top
maxHeap.push(5);
maxHeap.push(1);
maxHeap.push(9);
while (!maxHeap.empty()) {
    cout << maxHeap.top() << ' ';        // read the top first...
    maxHeap.pop();                       // ...then remove it: pop() returns nothing
}                                        // prints 9 5 1

priority_queue<int, vector<int>, greater<int>> minHeap;   // the smallest value is on top
// pushing 5, 1 and 9 the same way, then top() and pop(), prints 1 5 9
\`\`\`

How does it stay fast? Inside it is a **heap**. A heap is a structure that keeps the top item ready without sorting everything. This is a different meaning from heap memory, which the memory lessons cover. \`top()\` costs O(1), and each \`push\` or \`pop\` costs O(log n).

A few details to get right:

- **The default is largest first.** The types inside the angle brackets are called **type arguments**. For smallest first, give all three: the element type, \`vector<int>\` as the storage underneath, and \`greater<int>\` as the rule. C#'s \`PriorityQueue\` has the opposite default: it removes the lowest priority first.
- **\`pop()\` returns nothing.** Its return type is \`void\`. So read \`top()\` first, then call \`pop()\`.
- **Never touch an empty one.** Calling \`top()\` or \`pop()\` on an empty priority queue is undefined behavior, so check \`empty()\` first.

Here's what this lesson's operations cost, for a container of n items:

| Operation | Cost |
|---|---|
| \`unordered_map\` or \`unordered_set\`: insert, \`count\`, \`find\`, \`erase\`, \`m[key]\` | O(1) on average; O(n) in a rare worst case that the hashing lesson explains |
| \`map\`: the same operations | O(log n) |
| visit every entry with a range-for, or copy them into a vector | O(n) |
| \`sort\` with any comparator | O(n log n) comparisons |
| \`priority_queue\`: \`top()\` | O(1) |
| \`priority_queue\`: \`push\`, \`pop\` | O(log n) |
| \`find(v.begin(), v.end(), x)\` on a vector | O(n): it checks each element in turn |`,
      },
    ],
    example: {
      title: 'Count words and print the most frequent first',
      steps: [
        `**Plan in plain words first.** Read n, then n words. Print each distinct word with its count, higher counts first, and ties in alphabetical order.

The plan has three parts:

1. Count each word in a hash map from word to count. \`freq[w]++\` works because a missing word starts at 0.
2. A hash map has no order and cannot be sorted, so copy its (word, count) pairs into a vector.
3. Sort that vector with a comparator, count descending and then word ascending, and print it.

Counting is O(n) on average, and sorting the d distinct words is O(d log d).`,
        `**Write the C++.**
\`\`\`cpp
#include <iostream>
#include <string>
#include <unordered_map>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<string> words(n);
    for (auto& w : words) cin >> w;          // & so cin fills the real elements

    unordered_map<string, int> freq;
    for (const auto& w : words) freq[w]++;   // a missing word starts at 0

    vector<pair<string, int>> items(freq.begin(), freq.end());  // copy every (word, count) pair into a vector
    sort(items.begin(), items.end(), [](const pair<string, int>& a, const pair<string, int>& b) {
        if (a.second != b.second) return a.second > b.second;  // higher count first
        return a.first < b.first;                              // ties: A to Z
    });

    for (const auto& [word, times] : items) cout << word << ' ' << times << '\\n';
    return 0;
}
\`\`\`
This is one place where \`operator[]\` creating a 0 is exactly what you want. And because the map has no order, you copy its pairs into a vector and sort that.`,
        `**Run it.** Feed it \`5\`, then \`banana apple banana cherry apple\`. \`freq\` holds banana 2, apple 2 and cherry 1, in an order you can't predict. The comparator puts both count-2 words first. Their counts tie, so the name decides, and apple comes before banana.`,
        `**Try the close alternative.** Why bother with the vector? Let's skip it and sort the map itself: \`sort(freq.begin(), freq.end(), ...)\`. It does not compile. g++ reports "no match for 'operator-'" deep inside \`<algorithm>\`. Here's why: \`sort\` jumps between positions by subtracting iterators, and a hash map's iterators can only step forward one entry at a time.`,
      ],
      result: `The program prints \`apple 2\`, \`banana 2\` and \`cherry 1\`. In the comparator, \`a.second > b.second\` orders by count, and \`a.first < b.first\` breaks the tie. Copying the pairs into a vector is what makes the sort possible at all.`,
    },
    agentMistake: `Keep using an agent as a reviewer of your own code, with the prompt from part 1. And when an agent writes the code, look for these four lines. The first, third and fourth compile and pass small tests. The second compiles only as C++20, so it breaks a C++17 build:

\`\`\`cpp
if (freq[key] > 0) { /* ... */ }                                // inserts key with 0 when it is missing
if (freq.contains(key)) { /* ... */ }                           // C++20 only
sort(v.begin(), v.end(), [](int a, int b) { return a <= b; });  // true for equal values: undefined behavior
priority_queue<int> pq;                                         // largest first: wrong if you wanted the smallest
\`\`\`

Also look for hidden O(n²) work. \`find(v.begin(), v.end(), x)\` on a vector, inside a loop, scans the whole vector each time. An \`unordered_set\` answers the same question in O(1) on average.`,
    verify: `So how do you catch a broken comparator when small tests pass? GCC's standard library has a **debug mode** that checks how you use containers and comparators. You turn it on by adding \`-D_GLIBCXX_DEBUG\` to the compiler options.

Here's what it caught. A normal build that sorted \`{3, 1, 2, 3}\` with the \`<=\` comparator printed \`1 2 3 3\`, as if nothing were wrong. With \`-D_GLIBCXX_DEBUG\`, the same program stopped with:

\`\`\`text
Error: comparison doesn't meet irreflexive requirements, assert(!(a < a)).
\`\`\`

**Irreflexive** is the name of the rule that a value never comes before itself. Debug mode also stops a program that reads through \`end()\`, with "attempt to dereference a past-the-end iterator".

Use it together with \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\`, on https://godbolt.org or with g++ on your machine. For a priority queue, check the order with a small \`assert\` before you rely on it: push 5, 1 and 9, then assert that \`top()\` is the value you expect.`,
    misconception: {
      claim: `\`if (freq[key] > 0)\` only reads the map, so it is a safe way to ask whether a key is present.`,
      correction: `\`operator[]\` inserts \`key\` with the value 0 when it is missing, then reads that 0. So the answer is right, but the map grows by one entry for every missing key you ask about.

Why does that matter? Inside a loop over the same map, that growth can make the map reorganize its storage. That **invalidates** the loop's iterators. An invalidated iterator no longer points at a real entry, and using it is undefined behavior.

There's a second problem when a map stores indexes: a stored index of 0 also looks like "missing". So check with \`count\` or \`find\`, and keep \`freq[key]++\` for counting.`,
    },
    recap: [
      `\`unordered_map\` and \`unordered_set\` find a key in O(1) time on average. Use \`operator[]\` for counting, and \`count\` or \`find\` for checking.`,
      `An iterator marks one position. \`end()\` is one past the last element and also means "not found", and \`[key, value]\` names the two parts of a map entry.`,
      `A \`sort\` comparator returns true only when \`a\` must come before \`b\`. Never \`<=\`, and never a subtraction.`,
      `\`priority_queue<int>\` hands out the largest first, and \`priority_queue<int, vector<int>, greater<int>>\` the smallest. \`top\` is O(1), and \`push\` and \`pop\` are O(log n).`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `What does this print, and why?

\`\`\`cpp
unordered_map<string, int> freq;
freq["apple"]++;
if (freq["pear"] > 0) cout << "pear found\\n";
cout << freq.size() << '\\n';
\`\`\``,
        answer: `It prints only \`2\`. Here's what happens. \`freq["pear"]\` finds no "pear", so it inserts "pear" with the value 0 and returns that 0. The \`if\` is false, so "pear found" is not printed, but the map now holds two keys.

If you said 1, you assumed the check only reads. To check without inserting, write \`freq.count("pear") > 0\` or \`freq.find("pear") != freq.end()\`.`,
      },
      {
        kind: 'scenario',
        question: `A scanner reports the sizes of 1,000,000 files, one at a time, and must keep the 10 largest seen so far. A teammate proposes storing every size in a vector and sorting it at the end. What do you propose with a priority queue, which kind, and what does it cost?`,
        answer: `Keep a **min-heap** of at most 10 sizes. A min-heap is a priority queue with the smallest value on top: \`priority_queue<long long, vector<long long>, greater<long long>>\`.

Push each size. When the heap holds 11, \`pop()\` removes the smallest, and the smallest of 11 can't be among the 10 largest. Each push and pop works on at most 11 items, so the total is O(n log 10), which is effectively O(n). Memory stays at 11 sizes. Sorting everything costs O(n log n) time and O(n) memory.

Watch out for the default \`priority_queue<long long>\`. It keeps the largest on top, so \`pop()\` would throw away the biggest file instead of the smallest.`,
      },
      {
        kind: 'transfer',
        question: `A \`vector<Person> people\` must be sorted so that older people come first, and people of the same age are ordered by name from A to Z. \`Person\` has \`int age\` and \`string name\`. Write the \`sort\` call.`,
        answer: `\`\`\`cpp
sort(people.begin(), people.end(), [](const Person& a, const Person& b) {
    if (a.age != b.age) return a.age > b.age;  // older first
    return a.name < b.name;                    // ties: name in character-code order
});
\`\`\`

The comparator compares two people directly and returns a \`bool\`. So "descending age" becomes \`a.age > b.age\`, and only equal ages reach the name check.

The tempting wrong version is \`return a.age >= b.age;\`. For two people of the same age it returns true in both orders, which is undefined behavior, and it ignores the name. \`return b.age - a.age;\`, the number-returning style of C# comparers, also breaks the rules. C++ turns every nonzero difference into true, so for two different ages it answers "yes" in both orders.

One surprise worth saying out loud: as in part 1, string \`<\` compares character codes, and uppercase letters have the smaller codes. So "Zebra" sorts before "apple".`,
      },
    ],
    sources: [
      { title: 'cppreference: std::unordered_map::operator[]', url: 'https://en.cppreference.com/w/cpp/container/unordered_map/operator_at' },
      { title: 'cppreference: std::priority_queue', url: 'https://en.cppreference.com/w/cpp/container/priority_queue' },
      { title: 'cppreference: Compare (the rules a comparator must follow)', url: 'https://en.cppreference.com/w/cpp/named_req/Compare' },
    ],
  },
  'coding-hashing': {
    minutes: 67,
    problem: `Here's a classic. You get 100,000 numbers and a target, and you must find two numbers that add up to the target. The obvious way is to check every pair, and that's about 5 billion comparisons.

But think about how you'd do it by hand. As you walk the list, you'd remember the numbers you've already passed. Then each new number needs one lookup instead of a scan. Many array and string questions get fast in this same way.`,
    sections: [
      {
        title: 'How to spot a hashing problem',
        body: `In the interview, the hard part is often noticing which tool fits. These signals in a problem statement should make you think "hash map":

- "find two items that add up to, match or complete each other"
- "count", "frequency", "most common", "appears more than once"
- "anagram", "same characters", "group the items that share a property"
- the obvious solution has two nested loops, and n can reach 10,000 or more

Why does that last signal matter so much? Two nested loops over n items take about n² steps, so they're O(n²). One pass with constant work per item is O(n). For n = 100,000 that's 10 billion steps against 100,000. At roughly 100 million simple steps per second, it's about 100 seconds against a thousandth of a second.

So what's the catch? Memory. Hashing usually spends O(n) extra memory to buy the faster time.`,
      },
      {
        title: 'What happens inside a hash map',
        body: `You've used \`unordered_map\` already. Now let's see why it's fast, because the same reason explains when it gets slow. Inside, it keeps an array of **buckets**. Each bucket is a small list of entries.

So how does a key find its bucket? A **hash function** turns the key into a number. A common way to pick the bucket is the remainder after dividing that number by the bucket count. A lookup hashes the key again and searches only that one bucket. That's the whole trick: the cost doesn't depend on how many keys are stored.

Let's make it concrete with 8 buckets and a hash function that returns an integer key unchanged:

1. Key 3 goes to bucket 3.
2. Key 11 also goes to bucket 3, because 11 % 8 = 3.
3. Key 6 goes to bucket 6.
4. Looking up 11 checks only the two keys in bucket 3. It never touches bucket 6.

\`unordered_set\` works the same way, with keys only.

**When does it get slow?** Two different keys can land in the same bucket, as 3 and 11 did. That's called a **hash collision**, and the map then compares the keys in that bucket one by one. With a good hash function, buckets stay short, so insert and lookup take O(1) time on average. But if many keys collide, one lookup can take O(n).

There's one more cost. When the map gets too full, it moves every key into a bigger bucket array, and that move costs O(n). But each move makes the array much bigger, so moves get rarer as the map grows. That's why n inserts still cost O(n) in total, which is O(1) each when spread out. A cost that averages out to O(1) over many operations like this is called **amortized** O(1).

Keys have a cost too. Hashing a string of length k costs O(k), because the hash function reads every character.`,
      },
      {
        title: 'Two templates you will reuse',
        body: `Two shapes come up again and again. The first counts. The second looks up a partner before it stores the current element. In a pair-sum problem, the **partner** of \`nums[i]\` is \`target - nums[i]\`, the value that would complete the pair.

Before the code, one idea makes the second shape correct. An **invariant** is a statement your loop keeps true at the start of every iteration. Here the invariant is "the set holds every element before index i". While that holds, one lookup answers "have I already seen the partner of \`nums[i]\`?"

Read the comments, because the order of steps 1 and 2 is the whole point.

\`\`\`cpp
// Counting: how many times does each value appear?
unordered_map<int, int> countValues(const vector<int>& nums) {
    unordered_map<int, int> count;
    for (int x : nums) count[x]++;      // operator[] creating a 0 is what we want here
    return count;
}

// Lookup before insert: has the partner of nums[i] appeared earlier?
bool hasPairWithSum(const vector<int>& nums, int target) {
    unordered_set<int> seen;            // invariant: seen holds every element before index i
    for (int i = 0; i < (int)nums.size(); i++) {
        if (seen.count(target - nums[i])) return true;  // 1. look up the partner (count gives 1 or 0: true or false)
        seen.insert(nums[i]);                            // 2. then record nums[i]
    }
    return false;
}
\`\`\`

One shortcut: for lowercase English letters, you don't need a map at all. An \`int count[26] = {};\` array indexed by \`c - 'a'\` does the same job with less overhead.`,
      },
      {
        title: 'Practice the other four by hand',
        body: `Work through the Two Sum example below first. Then solve each of these on paper or in a plain editor. The notes give only the approach and the key idea, so you still do the real work.

1. **Valid Anagram.** Two words are anagrams when they have the same letters with the same counts. If the lengths differ, return false. Otherwise add 1 to \`count[c - 'a']\` for each letter of \`s\`, subtract 1 for each letter of \`t\`, and check that all 26 counts are zero. That's O(n) time and O(1) extra space, because the array always has 26 slots.
2. **Group Anagrams.** Here's the insight: anagrams share a sorted form. "eat", "tea" and "ate" all become "aet". So use the sorted form as the key of an \`unordered_map<string, vector<string>>\`. For n words of length up to k, this is O(n · k log k).
3. **Top K Frequent Elements.** Count first. Then notice that a value appears at most n times. So make a \`vector<vector<int>> buckets(n + 1)\` and put each value into \`buckets[itsCount]\`. Careful: a bucket here is just the list of values that share one count, not a hash map bucket. Then walk down from the highest count until you have k values. That's O(n). Sorting the (value, count) pairs, O(n log n), is a fine first answer to state.
4. **Product of Array Except Self.** No division allowed. The trick is that \`answer[i]\` is (product of everything left of i) × (product of everything right of i). Fill \`answer\` with left products from the left, then multiply in a running right product from the right. For [1, 2, 3, 4]: left [1, 1, 2, 6], right [24, 12, 4, 1], answer [24, 12, 8, 6]. That's O(n) time and O(1) extra space besides the output. There's no map here: running products do the remembering.`,
      },
    ],
    example: {
      title: 'Worked problem: Two Sum',
      steps: [
        `**Understand the problem.** Given \`nums\` and \`target\`, return the indexes of two different elements that add up to \`target\`. Exactly one answer exists. For example, \`nums = [2, 7, 11, 15]\` with \`target = 9\` gives \`[0, 1]\`.

Before you code, ask three questions. Can values be negative? Yes. Can a value repeat? Yes. May I use one element twice? No.`,
        `**Brute force first.** Try every pair \`i < j\`. Two nested loops give O(n²) time and O(1) extra space. With n = 100,000 that's about 5 billion pairs, which is too slow. Say it out loud anyway, because it gives you a correct baseline to improve on.`,
        `**Use the lookup-before-insert template.** What number would complete \`nums[i]\`? Its partner is \`target - nums[i]\`. So map each value to its index, and look up the partner before storing the current value.
\`\`\`cpp
vector<int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int, int> indexOf;               // value -> index where it appeared
    for (int i = 0; i < (int)nums.size(); i++) {
        int need = target - nums[i];
        auto it = indexOf.find(need);
        if (it != indexOf.end()) return {it->second, i};  // a vector of the two indexes
        indexOf[nums[i]] = i;                      // store only after the lookup
    }
    return {};                                     // no pair exists
}
\`\`\``,
        `**Dry run** with \`nums = [3, 2, 4]\` and \`target = 6\`:

| i | nums[i] | need | map before the lookup | what happens |
|---|---|---|---|---|
| 0 | 3 | 3 | {} | not found; store 3 → 0 |
| 1 | 2 | 4 | {3: 0} | not found; store 2 → 1 |
| 2 | 4 | 2 | {3: 0, 2: 1} | found at index 1; return [1, 2] |

Now try the close alternative: store first, look up second. At i = 0 the map already holds 3 → 0, so the lookup for 3 succeeds. It returns [0, 0], which uses one element twice.`,
        `**Complexity and edge cases.** One pass with O(1) average work per element gives O(n) time, and the map needs O(n) extra space. What about \`[3, 3]\` with target 6? It returns [0, 1], because the first 3 is stored before the second one looks for it. Negative values need no special case.

Could \`target - nums[i]\` overflow? This problem comes from LeetCode, a practice site, and its limits keep values and target between -10⁹ and 10⁹. So \`target - nums[i]\` stays within 2 × 10⁹, which fits in an \`int\`.`,
      ],
      result: `\`twoSum({3, 2, 4}, 6)\` returns \`[1, 2]\` in one pass. Why is it correct? Because of the invariant. When index i is checked, the map holds only the elements before i, so a match is always a different, earlier element.`,
    },
    agentMistake: `Solve Two Sum and the four practice problems yourself first. Then use an agent as a second pair of eyes. Ask it to "Find bugs without rewriting my code", to "Give me eight edge-case inputs with expected outputs", and to "Explain one different approach and its cost".

When an agent writes the solution, look for this hidden bug:

\`\`\`cpp
if (indexOf[need]) return {indexOf[need], i};   // inserts need, and index 0 looks like "missing"
\`\`\`

Why is it wrong? For \`nums = [3, 4]\` and \`target = 7\`, the partner 3 sits at index 0. So the \`if\` sees 0, treats it as false, and the pair is never found.

Two more things to check:

- \`count[c - 'a']\` when the input may contain uppercase letters or spaces. The index then leaves the range 0 to 25.
- \`find\` or \`erase\` on a vector inside the loop. Each one is O(n) on a vector, so one pass turns into O(n²).`,
    verify: `Turn the cases from this lesson into asserts. One C++ quirk first: wrap each vector comparison in double parentheses. Why? \`assert\` is a **macro**. A macro is replaced by text before the compiler really reads your code, and it splits its arguments at every comma that isn't inside parentheses. So the comma inside \`vector<int>{0, 1}\` would otherwise split its argument in two.

\`\`\`cpp
#include <cassert>
#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

// paste twoSum here

int main() {
    assert((twoSum({2, 7, 11, 15}, 9) == vector<int>{0, 1}));
    assert((twoSum({3, 2, 4}, 6) == vector<int>{1, 2}));       // must not reuse index 0
    assert((twoSum({3, 3}, 6) == vector<int>{0, 1}));          // duplicates
    assert((twoSum({-3, 4, 3, 90}, 0) == vector<int>{0, 2}));  // negative values
    assert(twoSum({1, 2}, 7).empty());                         // no pair
    cout << "all tests passed\\n";
}
\`\`\`

Run it on https://godbolt.org with \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\` and execution turned on. Then add one test with 100,000 numbers and the pair at the end. If it finishes quickly, you've seen the O(n) for yourself.`,
    misconception: {
      claim: `A hash map lookup always takes O(1) time, so any solution that uses one is O(n).`,
      correction: `O(1) is the average, and only with a good hash function. Collisions can make one lookup O(n).

Keys cost something too. Hashing a string key of length k costs O(k), so Group Anagrams with sorted keys costs O(n · k log k), not O(n). In the interview, say "O(n) on average", and mention the worst case if asked.`,
    },
    recap: [
      `A hash map turns "search everything I have seen" into one lookup that is O(1) on average, at the cost of O(n) memory.`,
      `Look up the partner before inserting the current element, so the map only holds earlier elements.`,
      `Use \`operator[]\` for counting, and \`count\` or \`find\` for checking.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `In \`twoSum\`, why does the code look up \`need\` before it stores \`nums[i]\`?`,
        answer: `So that an element never pairs with itself. Take \`[3, 2, 4]\` with target 6. Storing first puts 3 → 0 in the map, the lookup for 3 at i = 0 succeeds, and the result is [0, 0]. Looking up first keeps the invariant that the map holds only earlier elements.

You might think the order only affects speed. It doesn't: both orders do the same work, and only one is correct.`,
      },
      {
        kind: 'scenario',
        question: `You must report whether any two of 100,000 words (up to 10 lowercase letters each) are anagrams of each other. A teammate proposes comparing every pair. What do you propose, and what does it cost?`,
        answer: `Sort each word's letters to get a key, so "tea" becomes "aet". Keep an \`unordered_set<string>\` of keys. If a word's key is already in the set, return true. Otherwise insert it and move on.

That's O(n · k log k) time, a few million steps here, and O(n · k) memory. Comparing every pair is about 5 billion comparisons, far too slow. A key built from the 26 letter counts also works, in O(n · k).`,
      },
      {
        kind: 'transfer',
        question: `First Unique Character in a String: return the index of the first character that appears exactly once in a lowercase string, or -1. How do you solve it in O(n)?`,
        answer: `Two passes. First count each letter with \`int count[26] = {};\`. Then walk the string again from the left and return the first index whose letter has count 1, or -1. That's O(n) time and O(1) extra space.

Why not one pass? When you first meet a letter, you can't know yet whether it repeats later. And comparing each character with every other one works, but it's O(n²).`,
      },
    ],
    sources: [
      { title: 'LeetCode 1: Two Sum', url: 'https://leetcode.com/problems/two-sum/' },
      { title: 'cppreference: std::unordered_map', url: 'https://en.cppreference.com/w/cpp/container/unordered_map' },
      { title: 'NeetCode practice list (Arrays and Hashing)', url: 'https://neetcode.io/practice' },
    ],
  },
  'coding-pointers': {
    minutes: 58,
    problem: `How would you check whether "racecar" is a palindrome? A **palindrome** reads the same forwards and backwards. You could build a reversed copy and compare. And how would you find the longest part of "pwwkew" with no repeated letter? You could test every substring.

Both ideas work, and both waste work. This lesson shows a better way: two indexes that each move in one direction. Together they solve both problems in a single pass.`,
    sections: [
      {
        title: 'Two pointers: walking in from both ends',
        body: `**When to reach for it.** Watch for these signals:

- the input is sorted
- you compare items from both ends, as in palindromes or reversing in place
- you look for a pair or triplet with a given sum
- the problem says "in place" or "O(1) extra memory"

First, a naming warning, because this one confuses people. In this pattern a "pointer" is just an index: an \`int\` that says which element you're looking at. It isn't a C++ pointer variable such as \`int*\` from the memory lessons.

Here's the idea. Put one index, \`left\`, at the start and another, \`right\`, at the end. Each step compares the two items and moves at least one index inward, so they meet after at most n steps. That's O(n) time, meaning proportional to the input size n. It's also O(1) extra space, because you only store two numbers.

Let's run it on "racecar":

1. \`left = 0\` and \`right = 6\` both see 'r'.
2. 1 and 5 both see 'a'.
3. 2 and 4 both see 'c'.
4. Both indexes reach 3, and the loop stops. Every pair matched, so the word is a palindrome.

Why can you trust that? Because of the **invariant**. An invariant is a fact that's true at the start of every loop step. We'll write the positions from \`left\` to \`right\`, both included, as \`[left, right]\`. Here the invariant is "every pair outside \`[left, right]\` has already matched". So one mismatch is enough to end the check with false.

**Finding a pair with a given sum.** On a sorted array, the same two pointers find two values that add up to a target:
\`\`\`cpp
bool pairWithSumSorted(const vector<int>& nums, int target) {
    int left = 0, right = (int)nums.size() - 1;
    while (left < right) {
        int sum = nums[left] + nums[right];
        if (sum == target) return true;
        if (sum < target) left++;   // need a bigger sum: drop the smallest value
        else right--;               // need a smaller sum: drop the largest value
    }
    return false;
}
\`\`\`
So why is it safe to drop \`nums[left]\` when the sum is too small? Think about its best possible partner, the largest remaining value. Even \`nums[left]\` plus that value is too small. So \`nums[left]\` can't be in any answer, and you can move past it.

One more detail: the \`(int)\` cast matters. For an empty vector, \`nums.size() - 1\` would wrap to a huge unsigned number.`,
      },
      {
        title: 'Sliding window: a range that grows and shrinks',
        body: `**When to reach for it.** Watch for these signals:

- the "longest" or "shortest" contiguous part of the input
- "at most k distinct"
- "without repeating"
- "sum at least" or "sum at most"

What does **contiguous** mean? It means neighboring elements with no gaps, such as a substring or a subarray. A subsequence is different: it may skip elements. A window may not.

A **window** is the range \`[left, right]\`. Each step does three things:

1. **Expand.** Move \`right\` forward to add one element.
2. **Shrink.** While the window breaks the rule, move \`left\` forward to remove elements.
3. **Record.** After the shrink loop, the window is valid again. That's the invariant, and it's the moment to record the answer.

\`\`\`cpp
// Longest subarray with sum <= k. Assumes every number is positive and k >= 0.
int longestWindowAtMostK(const vector<int>& nums, int k) {
    int left = 0, best = 0;
    long long sum = 0;                          // state of the current window
    for (int right = 0; right < (int)nums.size(); right++) {
        sum += nums[right];                     // 1. expand: add nums[right]
        while (sum > k) {                       // 2. shrink while the rule is broken
            sum -= nums[left];
            left++;
        }
        best = max(best, right - left + 1);     // 3. [left, right] is valid: record it
    }
    return best;
}
\`\`\`

Wait, there's a \`while\` inside the \`for\`. Isn't that O(n²)? No, and this trips up almost everyone at first. \`right\` moves n times. \`left\` moves at most n times in total, because it never moves back. So the whole run takes at most 2n steps, which is O(n).

Counting the total work over the whole run, instead of the worst single step, is called **amortized** analysis.

One assumption hides in that first comment: every number is positive. Why does it matter? Shrinking must always move the window toward valid. With positive numbers, removing one always lowers the sum. Negative numbers break that.`,
      },
      {
        title: 'Practice the other two by hand',
        body: `Work through the worked example below first. Then solve these two on paper or in a plain editor.

1. **Valid Palindrome.** Ignore case and every character that isn't a letter or digit. Use left and right pointers, without building a cleaned copy. You'll need two helpers from \`<cctype>\`:
   - \`isalnum\` is true for a letter or digit.
   - \`tolower\` turns a letter into lowercase.

   Before each comparison, move \`left\` forward past characters where \`isalnum\` is false, and move \`right\` backward the same way. Both skip loops must also check \`left < right\`. Then compare with \`tolower\`.

   Pass both functions \`(unsigned char)s[i]\`. Here's why. With g++ on a PC, \`char\` is signed, so the bytes of a character such as 'é' come out negative. Passing such a negative value to \`isalnum\` or \`tolower\` is undefined behavior, and the cast makes it positive. Test with " ", which is a palindrome, and "0P", which is not. That's O(n) time and O(1) space.
2. **3Sum.** Return every unique triplet that sums to 0. Sort first, which is O(n log n). Then fix one number at a time. For each \`i\`, you need two later numbers that add up to \`-nums[i]\`, so that all three make 0. Find them with the sorted pair search from above, starting with \`left = i + 1\` and \`right = n - 1\`. Unlike \`pairWithSumSorted\`, don't stop at the first match. Record the triplet and keep going, because one \`i\` can be part of several. Duplicates are the hard part:
   - Skip \`i\` when \`i > 0\` and \`nums[i] == nums[i - 1]\`.
   - After recording a triplet, move both pointers inward, and skip \`left\` past values equal to the one just used.

   The total is O(n²), down from O(n³). Test fewer than three numbers, and \`[0, 0, 0, 0]\`, which gives exactly one triplet.`,
      },
    ],
    example: {
      title: 'Worked problem: Longest Substring Without Repeating Characters',
      steps: [
        `**Understand the problem.** Return the length of the longest substring of \`s\` with no repeated character. A substring is contiguous. So "abcabcbb" gives 3 ("abc"), "bbbbb" gives 1, and "pwwkew" gives 3 ("wke"). What about "pwke"? It skips a character, so it's a subsequence, and it doesn't count.

Ask two questions before coding. Which characters can appear? Letters, digits, symbols and spaces. Can \`s\` be empty? Yes, and then the answer is 0.`,
        `**Brute force first.** For each start \`i\`, extend \`j\` and add characters to a set until one repeats, and keep the longest length. State it as O(n²) time.

Here's a subtlety. A run with no repeated character can't be longer than the number of different characters, about 95 printable ones. So the inner loop stops within about 95 steps, and the brute force is really nearer 95 × n. The window is still better: it reads each character at most twice, not up to 95 times.`,
        `**Apply the sliding-window template.** What does the window need to remember? A count per character. The rule is "no character appears twice".
\`\`\`cpp
int lengthOfLongestSubstring(const string& s) {
    unordered_map<char, int> count;      // how often each char appears in the window
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        char c = s[right];
        count[c]++;                      // expand: take s[right]
        while (count[c] > 1) {           // c is now repeated: shrink from the left
            count[s[left]]--;
            left++;
        }
        best = max(best, right - left + 1);
    }
    return best;
}
\`\`\`
Notice that only \`c\` needs checking. Before the expand step the window had no repeats, so only the new character can be repeated now.`,
        `**Dry run** on "pwwkew" (indexes 0 to 5). Watch \`left\` jump when the second w arrives:

| right | char | shrink steps | window [left, right] | best |
|---|---|---|---|---|
| 0 | p | none | [0, 0] "p" | 1 |
| 1 | w | none | [0, 1] "pw" | 2 |
| 2 | w | remove p, then w; left = 2 | [2, 2] "w" | 2 |
| 3 | k | none | [2, 3] "wk" | 2 |
| 4 | e | none | [2, 4] "wke" | 3 |
| 5 | w | remove w; left = 3 | [3, 5] "kew" | 3 |`,
        `**Complexity and edge cases.** Each character enters the window once and leaves at most once, so the time is O(n). The map holds one entry per distinct character, so the space is O(min(n, alphabet size)).

Edge cases: "" returns 0, " " returns 1 because a space is a character, and "abba" returns 2.

There's a faster variant. It stores each character's last index and jumps \`left\` straight to \`last + 1\`. But it must write \`left = max(left, last + 1)\`, so that \`left\` never moves backward. You'll see below what goes wrong without it.`,
      ],
      result: `\`lengthOfLongestSubstring("pwwkew")\` returns 3, first reached with the window "wke". Why is it correct? The shrink loop restores the rule after every expand step, so every window that updates \`best\` has no repeated character.`,
    },
    agentMistake: `After you've solved all three by hand, bring in an agent. Ask it to review your code, to suggest edge cases (empty string, one character, all characters equal, "abba"), and to explain the last-index variant.

When an agent writes the code, look for these two lines:

\`\`\`cpp
for (int i = 0; i < nums.size() - 2; i++) { /* ... */ }  // 3Sum: with 0 or 1 numbers, size() - 2 wraps to a huge value
left = last[c] + 1;                                      // no max(): left can jump backward
\`\`\`

Let's trace the second one on "abba". The second 'a' finds \`last['a'] == 0\`. So \`left\` moves back from 2 to 1, the window "bba" is counted, and the answer becomes 3 instead of 2.

Also look for a shrink step written as \`if\` instead of \`while\`. It removes only one character, even when the window needs to lose several.`,
    verify: `Here's a test file. Each assert is a case from this lesson, and "abba" is there on purpose.

\`\`\`cpp
#include <algorithm>
#include <cassert>
#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;

// paste lengthOfLongestSubstring here

int main() {
    assert(lengthOfLongestSubstring("abcabcbb") == 3);
    assert(lengthOfLongestSubstring("bbbbb") == 1);
    assert(lengthOfLongestSubstring("pwwkew") == 3);
    assert(lengthOfLongestSubstring("") == 0);
    assert(lengthOfLongestSubstring(" ") == 1);
    assert(lengthOfLongestSubstring("abba") == 2);   // catches a left pointer that moves back
    cout << "all tests passed\\n";
}
\`\`\`

Run it on https://godbolt.org with \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\`. For 3Sum, add a test with fewer than three numbers. If your loop bound wraps around, as \`nums.size() - 2\` does above, the address sanitizer reports the out-of-bounds read.`,
    misconception: {
      claim: `A \`while\` loop inside a \`for\` loop always means O(n²) time.`,
      correction: `Don't count loops. Count how far each pointer moves in total. In a sliding window, \`right\` moves n times, and \`left\` moves at most n times over the whole run, because it never goes back. That's at most 2n steps, so the time is O(n).

Nested loops do cost O(n²) when the inner loop starts again from the beginning each time, as in the brute force.`,
    },
    recap: [
      `Two pointers from both ends work when each comparison tells you which end can be dropped, as in palindromes and sorted pair sums.`,
      `A sliding window expands \`right\` every step and shrinks \`left\` while the rule is broken. Record the answer once the window is valid again.`,
      `A window runs in O(n) because each pointer only moves forward. That's an amortized argument: it counts the total work, not the worst single step.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `In \`lengthOfLongestSubstring\`, why is it enough to check \`count[c] > 1\` after adding \`c\`, instead of checking every character in the window?`,
        answer: `Before \`c\` was added, the window had no repeats, because the previous shrink loop restored that invariant. Adding one character can only repeat that character. So \`count[c]\` is the only count that can reach 2.

Checking the whole map every step would still be correct, but it wastes up to O(alphabet size) work per step. You might worry that shrinking could create a repeat elsewhere. It can't, because shrinking only lowers counts.`,
      },
      {
        kind: 'scenario',
        question: `A sorted array holds 1,000,000 integers. You must say whether two of them sum to a target, using O(1) extra memory. A hash set solves it in O(n) time. Is it acceptable, and what do you use?`,
        answer: `No. A hash set needs O(n) extra memory, which breaks the requirement. Use two pointers from both ends instead. Move \`left\` right when the sum is too small, and \`right\` left when it's too large. That's O(n) time and O(1) memory, and it relies on the sorted order.

Why is moving \`left\` safe? \`nums[left]\` plus the largest remaining value is still too small, so \`nums[left]\` can't be in any answer.`,
      },
      {
        kind: 'transfer',
        question: `Minimum Size Subarray Sum: given positive integers and a target, return the length of the shortest contiguous subarray whose sum is at least the target, or 0. How do you change the window template?`,
        answer: `Expand \`right\` and add to the sum as before. Then flip the shrink rule: shrink *while* the window is valid, meaning \`sum >= target\`. Record the length inside the shrink loop, before removing \`nums[left]\`, because every valid window is a candidate for the minimum. Start \`best\` above any possible length, and return 0 if it never changed. It's still O(n).

The easy mistake is to record after the shrink loop, as in the "longest" template. By then the window has just become invalid, so you'd record sums below the target.`,
      },
    ],
    sources: [
      { title: 'LeetCode 3: Longest Substring Without Repeating Characters', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/' },
      { title: 'LeetCode 125: Valid Palindrome', url: 'https://leetcode.com/problems/valid-palindrome/' },
      { title: 'LeetCode 15: 3Sum', url: 'https://leetcode.com/problems/3sum/' },
    ],
  },
  'coding-stack': {
    minutes: 48,
    problem: `Picture a config file full of nested brackets, such as \`{[()]}\`. How do you check that they're balanced? You need to know which bracket was opened most recently and is still waiting for its partner.

Could you just count them? No. \`([)]\` has two of each kind and is still wrong. What you need is a structure that answers "what is the latest unmatched item?" in O(1) time, meaning constant time, whatever the input size. That structure is a stack.`,
    sections: [
      {
        title: 'Stacks and queues in C++',
        body: `Let's start with two simple ideas.

A **stack** is last in, first out, often written **LIFO**. You see and remove only the item added most recently, like the top plate of a pile. To reach a plate in the middle, you'd have to lift off the ones above it first.

A **queue** is first in, first out, often written **FIFO**. Items leave in arrival order, like people in a line.

Here's the C++ for both. They need \`#include <stack>\` and \`#include <queue>\`.

| Operation | \`stack<int> st\` | \`queue<int> q\` |
|---|---|---|
| add | \`st.push(x)\` | \`q.push(x)\` |
| look | \`st.top()\` | \`q.front()\` |
| remove | \`st.pop()\` | \`q.pop()\` |
| check | \`st.empty()\`, \`st.size()\` | \`q.empty()\`, \`q.size()\` |

All of these are O(1), constant time whatever the size.

**Two C# habits to unlearn.** If you've used C#'s \`Stack<T>\` and \`Queue<T>\`, two things will surprise you:

1. In C++, \`pop()\` returns nothing. C#'s \`Pop()\` and \`Dequeue()\` return the removed item. So in C++ you read \`top()\` or \`front()\` first, then call \`pop()\`.
2. On an empty collection, C# throws an \`InvalidOperationException\`, which stops the program unless you catch it. C++ throws nothing. Calling \`top()\`, \`front()\` or \`pop()\` on an empty container is **undefined behavior**. That means the standard sets no rule for what happens: the program may crash, or return garbage with no error message. So check \`empty()\` first, every time.

A \`vector\` also works as a stack, using \`push_back\`, \`back\` and \`pop_back\`. Reach for it when you also need to loop over the items.

**When to reach for each.** Reach for a stack when the problem mentions:

- matching or nesting, such as brackets or HTML tags
- "most recent", or undo
- evaluating an expression
- "next greater" or "next warmer", which the next section explains

Reach for a queue when items must be handled in arrival order, or for level-by-level search, which the trees lesson covers.`,
      },
      {
        title: 'The monotonic stack: who is still waiting?',
        body: `Here's a problem that looks like it needs nested loops. For each value in an array, find the first bigger value to its right. That value is called its **next greater element**. Checking every later value for every index is O(n²), but a stack does it in O(n).

The trick is a **monotonic stack**. A monotonic stack keeps its items in sorted order. In the code below, the stack holds indexes, and the values at those indexes never increase from bottom to top.

How does it stay sorted? Before pushing a new item, you pop every smaller item. And here's the nice part: each item you pop has just met its next greater element, which is the new item.

\`\`\`cpp
// For each index, the index of the next bigger value to its right, or -1 if none.
vector<int> nextGreaterIndex(const vector<int>& nums) {
    int n = nums.size();
    vector<int> answer(n, -1);
    stack<int> st;                                // indexes still waiting for a bigger value
    for (int i = 0; i < n; i++) {
        while (!st.empty() && nums[i] > nums[st.top()]) {
            answer[st.top()] = i;                 // nums[i] is the first bigger value
            st.pop();
        }
        st.push(i);
    }
    return answer;
}
\`\`\`

Two details are worth understanding:

- **The stack stores indexes, not values.** You need positions to fill \`answer\` and to compute distances. You can always get the value back with \`nums[st.top()]\`.
- **The nested \`while\` is still O(n) in total.** It's the same amortized count as the sliding window. Each index is pushed once and popped at most once, so the whole run takes at most 2n steps.`,
      },
      {
        title: 'Practice the other two by hand',
        body: `Work through the worked example below first. Then solve these two on paper or in a plain editor.

1. **Min Stack.** Support \`push\`, \`pop\`, \`top\` and \`getMin\`, all in O(1).

   Why not keep one variable for the current minimum? Because after you pop the minimum, you no longer know the previous one. Instead, store a pair on each level: the value, and the minimum of everything at or below it. Then \`getMin\` reads the top pair, and \`pop\` restores the previous minimum automatically. A class with a \`vector<pair<int, int>>\` member works well.

   There's also a two-stack version. One stack holds every value. A second one, the **min stack**, holds the minimums. Push a value onto it when it is empty or the value is less than *or equal to* its top. When \`pop\` removes a value equal to the min stack's top, pop the min stack too. The *or equal to* matters: it lets a repeated minimum survive a pop.
2. **Daily Temperatures.** For each day, how many days until a warmer one, or 0 if never? Take the template, make 0 the default, and store the distance \`i - st.top()\` instead of the index. Dry run \`[73, 74, 75, 71, 69, 72, 76, 73]\` by hand, and you should get \`[1, 1, 4, 2, 1, 1, 0, 0]\`. Then explain to yourself why index 2 (75) waits on the stack until index 6. It's O(n) time and space.`,
      },
    ],
    example: {
      title: 'Worked problem: Valid Parentheses',
      steps: [
        `**Understand the problem.** The string contains only \`( ) [ ] { }\`. It's valid when every opening bracket is closed by the same type, in the correct order. So \`"()[]{}"\` and \`"{[()]}"\` are valid, while \`"(]"\`, \`"([)]"\` and \`"(("\` are not.

Ask two questions. Can it be empty? Treat that as valid. Can other characters appear? On LeetCode, no.`,
        `**Brute force first.** Delete any adjacent "()", "[]" or "{}", and repeat until nothing changes. The string is valid if it ends empty. Each pass is O(n), and you may need about n/2 passes, so this is O(n²).`,
        `**Use a stack of open brackets.** Here's the key idea. An opening bracket waits on the stack. A closing bracket must match the most recent waiting one, which is the top.
\`\`\`cpp
bool isValid(const string& s) {
    stack<char> st;                         // opening brackets still waiting for a partner
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);
        } else {
            if (st.empty()) return false;   // a closer with nothing open
            char open = st.top();
            st.pop();
            if ((c == ')' && open != '(') ||
                (c == ']' && open != '[') ||
                (c == '}' && open != '{')) return false;
        }
    }
    return st.empty();                      // leftover openers were never closed
}
\`\`\``,
        `**Dry run** on \`"([)]"\` and \`"{[()]}"\`. Watch what happens at the third character of the first one:

| input | characters | stack afterwards (bottom → top) | what happens |
|---|---|---|---|
| \`([)]\` | \`(\` | \`(\` | push |
| | \`[\` | \`( [\` | push |
| | \`)\` | \`(\` | pop \`[\`, which does not match \`)\`; return false |
| \`{[()]}\` | \`{\` \`[\` \`(\` | \`{ [ (\` | three pushes |
| | \`)\` \`]\` \`}\` | empty | each closer pops its own partner |
| | end of string | empty | return true |`,
        `**Complexity and edge cases.** Each character is pushed or popped once, so the time is O(n), and a string of only openers needs O(n) space.

Now the edge cases. \`"]"\` hits the \`empty()\` check, and \`"(("\` ends with a non-empty stack. An odd length can never be valid, so you may return false early.`,
      ],
      result: `\`isValid("([)]")\` returns false at the third character, and \`isValid("{[()]}")\` returns true. Why does this work? The top of the stack is always the most recent unmatched opener, and that's exactly the bracket the next closer must match.`,
    },
    agentMistake: `Solve all three by hand first. Then ask an agent to review your code, to list untested edge cases, and to explain the two-stack Min Stack.

In code an agent wrote, look for these two traps. Both pass the examples in the problem statement:

\`\`\`cpp
char open = st.top();                                  // no empty() check: "]" calls top() on an empty stack
if (mins.empty() || val < mins.top()) mins.push(val);  // Min Stack with two stacks: should be <=
\`\`\`

Let's trace the second one. Remember that \`pop\` also pops the min stack when the removed value equals its top. With \`<\`, the sequence push 0, push 1, push 0, pop empties the min stack while a 0 is still stored. So the next \`getMin()\` reads an empty stack.

Also look for Daily Temperatures written as nested loops that scan forward from each day. It passes small tests, but it's O(n²) and times out at 100,000 days.`,
    verify: `Turn the examples from this lesson into asserts, including the two commented edge cases:

\`\`\`cpp
#include <cassert>
#include <iostream>
#include <stack>
#include <string>
using namespace std;

// paste isValid here

int main() {
    assert(isValid("()[]{}"));
    assert(isValid("{[()]}"));
    assert(!isValid("(]"));
    assert(!isValid("([)]"));
    assert(!isValid("(("));   // leftover openers
    assert(!isValid("]"));    // a closer first: needs the empty() check
    assert(isValid(""));
    cout << "all tests passed\\n";
}
\`\`\`

Run it on https://godbolt.org with \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\`. With GCC you can also add \`-D_GLIBCXX_ASSERTIONS\`. It makes the standard library stop with a message when you call \`top()\` or \`back()\` on an empty container, so silent undefined behavior turns into a clear failure.`,
    misconception: {
      claim: `If a string has as many opening as closing brackets of each type, it is valid.`,
      correction: `Counts ignore order. \`"([)]"\` has one bracket of each kind and is invalid, because \`)\` arrives while \`[\` is the most recently opened bracket. \`")("\` has equal counts too, and it closes before it opens.

A stack checks order, because its top is the bracket that is open right now.`,
    },
    recap: [
      `Use a stack when the most recent unmatched item decides what happens next, and a queue when items must be handled in arrival order.`,
      `In C++, \`pop()\` returns nothing, and \`top()\` on an empty stack is undefined behavior. So check \`empty()\` first.`,
      `A monotonic stack finds the next greater element for every index in O(n), because each index is pushed and popped at most once.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `In \`isValid\`, what happens on the input \`"]"\` if you delete \`if (st.empty()) return false;\`?`,
        answer: `The first character is a closer, so the code calls \`st.top()\` on an empty stack. That's undefined behavior. Nothing is thrown, and the program may crash, or read a garbage character and return anything. With the check, the function returns false at once, which is correct because nothing was open.

A common wrong belief is that \`top()\` throws an exception you could catch. That's what C#'s \`Stack<T>\` does when you call \`Peek()\` on an empty stack. C++ does not.`,
      },
      {
        kind: 'scenario',
        question: `For Min Stack, a teammate suggests one integer \`currentMin\` next to a normal stack, updated on each push. Does \`getMin\` stay correct after pops? What do you suggest?`,
        answer: `It breaks after the minimum is popped. Push 5, push 2, pop: \`currentMin\` is still 2, but 2 is gone, and finding the new minimum needs an O(n) scan.

Store the minimum per level instead, either as (value, minimum at or below) pairs or in a second stack. Then a pop removes the old minimum together with its value, and the new top already holds the right minimum. Every operation stays O(1).`,
      },
      {
        kind: 'transfer',
        question: `Remove All Adjacent Duplicates in String: repeatedly remove two equal neighboring letters, so "abbaca" becomes "ca". How do you solve it in one pass?`,
        answer: `Use a string as a stack, with \`push_back\`, \`back\` and \`pop_back\`. For each character, pop if the stack's last character equals it. Otherwise push it. On "abbaca" the stack goes "a", "ab", "a", "", "c", "ca". What's left is the answer, in O(n) time.

It's the same idea as Valid Parentheses: the latest unmatched character decides what happens next. The slow approach scans the string and calls \`erase\` on each pair. That's O(n) per removal and O(n²) overall.`,
      },
    ],
    sources: [
      { title: 'LeetCode 20: Valid Parentheses', url: 'https://leetcode.com/problems/valid-parentheses/' },
      { title: 'LeetCode 739: Daily Temperatures', url: 'https://leetcode.com/problems/daily-temperatures/' },
      { title: 'cppreference: std::stack', url: 'https://en.cppreference.com/w/cpp/container/stack' },
    ],
  },
  'coding-lists': {
    minutes: 55,
    problem: `A linked list question hands you one thing: the memory address of the first node. Each node stores a value and the address of the next node. Your job is to rewire those addresses without losing the rest of the list.

Here's what makes it hard. One assignment in the wrong order makes half the list unreachable, and nothing warns you. C# hides addresses behind references and frees unused objects for you. C++ shows you the addresses and leaves the cleanup to you.`,
    sections: [
      {
        title: 'Nodes and pointers in C++',
        body: `Let's build the picture first, because every line of list code makes sense once you can see it.

Picture memory as a long row of numbered boxes. Every object sits in some of them. An object's **address** is the number of its first box.

A **linked list** is a chain of **nodes**. Each node is a small object that holds a value and the address of the next node. Suppose the node holding 1 sits at address 1000, and the node holding 2 sits at address 2000. Real addresses are much larger, but the idea is the same. The first node's \`next\` field stores 2000, and that number is the whole link between them.

So how do you hold an address in C++? With a **pointer**. A pointer is a variable that stores an address. Here's how to read the syntax:

- \`ListNode* p\` means "p holds the address of a \`ListNode\`".
- \`p->val\` reads the \`val\` field of the node that \`p\` points to.
- \`nullptr\` means "points to nothing". The last node's \`next\` is \`nullptr\`.
- \`new ListNode(5)\` creates a node on the heap and returns its address. The **heap** is memory that stays alive until you free it.

\`\`\`cpp
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}           // new ListNode(5)
    ListNode(int x, ListNode* n) : val(x), next(n) {}    // new ListNode(5, rest)
};
\`\`\`

The part after the colon in each constructor is called an **initializer list**. It sets the fields before the constructor body runs.

**Four rules for pointer lines.** These cover almost every line in this lesson, so read them slowly:

1. \`p = p->next;\` copies an address into \`p\`. Only \`p\` moves to the next node. The list itself doesn't change.
2. \`p->next = q;\` changes the node that \`p\` points to. From now on, the list continues at \`q\`. Whatever came after \`p\` before is reachable only if another pointer still holds its address.
3. Reading \`p->val\` or \`p->next\` when \`p\` is \`nullptr\` is **undefined behavior**. The C++ standard sets no rule for what happens, and in practice the program usually crashes. C# would throw a \`NullReferenceException\` that you could catch. C++ doesn't, so check for \`nullptr\` first.
4. A variable can also hold a node itself instead of its address, as \`dummy\` does in \`build\` below. \`&dummy\` gives that node's address.

**What about freeing memory?** In production C++, every \`new\` needs a matching \`delete\`. Without it, the program has a **memory leak**, which means memory that is never given back. Interview and LeetCode code usually creates nodes with \`new\` and never deletes them, to keep the code short, and interviewers accept that. Just say it once: "I'm not freeing the nodes here; in production I'd use \`delete\` or \`unique_ptr\`."

**Two helpers for testing.** \`build\` turns a vector into a list, and \`toVector\` turns a list back into a vector you can compare. \`build\` uses a **dummy head**. A dummy head is a fake node placed before the real first node, so adding the first real node needs no special case.

\`\`\`cpp
ListNode* build(const vector<int>& vals) {
    ListNode dummy(0);            // a local variable; it disappears when build returns
    ListNode* tail = &dummy;      // &dummy is the address of dummy
    for (int v : vals) {
        tail->next = new ListNode(v);
        tail = tail->next;
    }
    return dummy.next;            // never return &dummy: it is gone after the return
}

vector<int> toVector(ListNode* head) {
    vector<int> out;
    for (ListNode* p = head; p != nullptr; p = p->next) out.push_back(p->val);
    return out;
}
\`\`\``,
      },
      {
        title: 'Spotting list problems, and three moves that solve them',
        body: `**When to expect a list problem.** The signals:

- the input is a \`ListNode* head\`
- the problem says "in place" or "O(1) extra memory", meaning a fixed number of variables however long the list is
- it asks you to reverse, merge, split, find the middle or the k-th node from the end, or detect a cycle

Almost every list solution uses some mix of three moves:

1. **Save before you overwrite.** Before you change \`curr->next\`, store the old value. Otherwise the rest of the list is lost.
2. **Dummy head.** When the head itself may change, as in merging or deleting the first node, start from a dummy node and return \`dummy.next\`.
3. **Fast and slow pointers.** Move \`slow\` one node per step and \`fast\` two. When \`fast\` reaches the end, \`slow\` is in the middle. A list has a **cycle** when following \`next\` leads back to a node you already passed, so you never reach \`nullptr\`. If the list has one, \`fast\` eventually lands on \`slow\`.

Here's move 3 finding the middle:

\`\`\`cpp
ListNode* middle(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast != nullptr && fast->next != nullptr) {  // check fast first, then fast->next
        slow = slow->next;          // one step
        fast = fast->next->next;    // two steps
    }
    return slow;                    // 1-2-3-4-5 gives 3; 1-2-3-4 gives 3 (the second middle)
}
\`\`\`

Look closely at the \`while\` condition, because the order matters. \`&&\` stops at the first false part, so \`fast->next\` is only read when \`fast\` is not null. Swap the two checks, and an even-length list makes \`fast\` null, and then the condition reads \`fast->next\` through a null pointer. That's undefined behavior, and in practice usually a crash.`,
      },
      {
        title: 'Practice the other two by hand',
        body: `Work through the worked example below first. Then solve these two on paper or in a plain editor.

1. **Merge Two Sorted Lists.** Use a dummy head and a \`tail\` pointer. While both lists have nodes, attach the smaller front node to \`tail->next\`, advance that list, and advance \`tail\`. When one list runs out, attach the rest of the other in one step. That's safe because the rest is already sorted. Return \`dummy.next\`. For lists of n and m nodes, it's O(n + m) time and O(1) extra space, because you reuse the nodes. Test with one or both lists empty.
2. **Linked List Cycle.** Return true if following \`next\` ever reaches a node twice. Use the loop from \`middle\`, and after each move return true if \`slow == fast\`. If \`fast\` reaches null, there's no cycle.

   Why must they meet inside a cycle? Because the gap between them shrinks by exactly one node per step. Compare pointers, not values, because different nodes can hold equal values. An \`unordered_set<ListNode*>\` of visited nodes also works, with O(n) extra space.`,
      },
    ],
    example: {
      title: 'Worked problem: Reverse Linked List',
      steps: [
        `**Understand the problem.** A **singly linked** list is one where each node points only to the next node, never back. Reverse one and return the new head. So \`1 → 2 → 3 → null\` becomes \`3 → 2 → 1 → null\`.

Ask two questions. Can the list be empty? Yes: LeetCode allows 0 to 5,000 nodes. Should you reverse in place? Usually yes.`,
        `**Brute force first.** Copy the values into a \`vector\`, then walk the list again and write them back in reverse order. That's O(n) time and O(n) extra space. The interviewer will usually ask for O(1) extra space next.`,
        `**Rewire in place.** Keep two pointers. \`prev\` is the head of the part already reversed, and \`curr\` is the first node not yet reversed. The **invariant** is a fact that's true at the start of every loop step. Here it's that these two parts together hold every node.
\`\`\`cpp
ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;          // reversed part, empty at the start
    ListNode* curr = head;             // part still to reverse
    while (curr != nullptr) {
        ListNode* next = curr->next;   // 1. save the rest of the list
        curr->next = prev;             // 2. point curr backwards
        prev = curr;                   // 3. the reversed part grows by one node
        curr = next;                   // 4. continue with the saved rest
    }
    return prev;                       // prev is the new head
}
\`\`\``,
        `**Dry run** on \`1 → 2 → 3\`:

| loop | curr | next (saved) | reversed part after the step | prev | curr after |
|---|---|---|---|---|---|
| start | 1 | | empty | null | 1 |
| 1 | 1 | 2 | 1 → null | 1 | 2 |
| 2 | 2 | 3 | 2 → 1 → null | 2 | 3 |
| 3 | 3 | null | 3 → 2 → 1 → null | 3 | null |

Now try the close alternative: swap steps 1 and 2. \`curr->next = prev\` runs first, so node 1 points to null, and the saved \`next\` is null too. The loop ends after one node and returns \`1 → null\`. Nodes 2 and 3 are lost.`,
        `**Complexity and edge cases.** One pass with constant work per node gives O(n) time and O(1) extra space. An empty list returns \`nullptr\`, and a single node returns itself.

What about recursion? A **recursive** function is one that calls itself, here to reverse the rest of the list. The **call stack** is the memory where each unfinished function call waits for the call it made. So a recursive version uses O(n) memory there, and a very long list can overflow it.`,
      ],
      result: `\`reverseList\` turns \`1 → 2 → 3\` into \`3 → 2 → 1 → null\` with three pointer variables. Each loop step moves one node from the front of the unreversed part to the front of the reversed part. And because \`next\` is saved first, no node ever becomes unreachable.`,
    },
    agentMistake: `Solve all three by hand first, on paper, with boxes for nodes and arrows for pointers. It feels slow, but drawing is how you catch a lost link before the computer does. Then ask an agent to review your code, and to write tests for an empty list, one node, two nodes, a cycle that starts at the head, and a cycle at the last node.

In list code an agent wrote, look for these three lines:

\`\`\`cpp
while (fast->next != nullptr) { /* ... */ }   // even-length list: fast becomes null, then null->next
return &dummy;                                // the address of a local variable that is gone after return
delete curr; curr = curr->next;               // reads a node after freeing it (use-after-free)
\`\`\`

One more trap. An agent asked to "fix the memory leaks" may add \`delete\` in the wrong place. That turns a harmless leak into a **use-after-free**, which means using memory after it has been given back. A use-after-free may crash or silently corrupt data. In an interview, leaking nodes is fine as long as you say so.`,
    verify: `Here's a test file. It checks the reverse on three, one and zero nodes, and it builds a list with a cycle for your own tests:

\`\`\`cpp
#include <cassert>
#include <iostream>
#include <vector>
using namespace std;

// paste ListNode, build, toVector and reverseList here

int main() {
    assert((toVector(reverseList(build({1, 2, 3}))) == vector<int>{3, 2, 1}));
    assert((toVector(reverseList(build({7}))) == vector<int>{7}));
    assert(reverseList(nullptr) == nullptr);           // empty list
    ListNode* c = build({3, 2, 0, -4});
    c->next->next->next->next = c->next;               // the last node points back to node 2: a cycle
    // never call toVector on c: it would loop forever
    cout << "all tests passed" << endl;                // endl prints the line at once
}
\`\`\`

Use the cycle list \`c\` to test your own \`hasCycle\`. Run the file on https://godbolt.org with \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\`. The address sanitizer catches use-after-free.

Where leak detection is on, as it is in WSL, one more checker runs at the end. **LeakSanitizer** is the part of the address sanitizer that looks for memory that was never freed. It reports the nodes that were never deleted, and the exit code becomes non-zero. In interview-style code that report is expected. Your tests passed if "all tests passed" appears above it.`,
    misconception: {
      claim: `Inside a cycle, the fast pointer can jump over the slow pointer, so the two might never meet.`,
      correction: `Once both are inside the cycle, each step moves \`fast\` two nodes and \`slow\` one. So the distance \`fast\` still has to cover to reach \`slow\` shrinks by exactly one per step, for example 3, 2, 1, 0.

Can it skip 0? No, because it only ever shrinks by one. They meet before \`slow\` completes one lap, so the time stays O(n).`,
    },
    recap: [
      `Save \`curr->next\` before you overwrite it. That one rule prevents most lost-list bugs.`,
      `Use a dummy head when the first node may change, and return \`dummy.next\`.`,
      `Fast and slow pointers find the middle and detect cycles in O(n) time with O(1) extra space.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `In \`reverseList\`, what is returned for \`1 → 2 → 3\` if \`curr->next = prev;\` runs before \`ListNode* next = curr->next;\`?`,
        answer: `It returns \`1 → null\`. After \`curr->next = prev\`, node 1's \`next\` is already null. So the saved \`next\` is null, \`curr\` becomes null, and the loop ends after one node. Nodes 2 and 3 are unreachable.

You might guess it still reverses the list and just returns the wrong head. In fact only one node is processed.`,
      },
      {
        kind: 'scenario',
        question: `You must remove every node with value 7 from \`7 → 7 → 1 → 7\`. Your first attempt treats the head separately and fails when the list starts with two 7s. How do you write it without special cases?`,
        answer: `Create a dummy node whose \`next\` is the head, and walk with \`prev\` starting at the dummy. While \`prev->next\` is not null:

- If \`prev->next->val == 7\`, unlink it with \`prev->next = prev->next->next\`, and keep \`prev\` where it is.
- Otherwise, move \`prev\` forward.

Return \`dummy.next\`, which here is the node 1. Why keep \`prev\` in place after an unlink? Because the new next node might be a 7 too, and moving \`prev\` would skip it. That's how two 7s in a row get handled. And with the dummy, the real head is removed by the same code as every other node.`,
      },
      {
        kind: 'transfer',
        question: `Check whether a linked list is a palindrome (\`1 → 2 → 2 → 1\` is one) with O(1) extra space. Which moves from this lesson do you combine?`,
        answer: `Combine two moves. Find the middle with fast and slow pointers, and reverse the second half with the \`reverseList\` loop. Then walk from the head and from the start of the reversed half, comparing values until the reversed half ends. That's O(n) time and O(1) extra space.

Copying the values into a \`vector\` and using two pointers from both ends is simpler and correct. But it uses O(n) extra space, so it breaks the requirement. If the caller needs the list unchanged, reverse the second half back afterwards.`,
      },
    ],
    sources: [
      { title: 'LeetCode 206: Reverse Linked List', url: 'https://leetcode.com/problems/reverse-linked-list/' },
      { title: 'LeetCode 141: Linked List Cycle', url: 'https://leetcode.com/problems/linked-list-cycle/' },
      { title: 'LeetCode 21: Merge Two Sorted Lists', url: 'https://leetcode.com/problems/merge-two-sorted-lists/' },
    ],
  },
  'coding-trees': {
    minutes: 63,
    problem: `A folder structure, an org chart and an HTML page are all trees. In each one, every item sits under exactly one parent, except the single item at the top.

Interview questions about trees ask things like "how deep is this tree?" or "list the values level by level". The good news is that two ways of walking answer almost all of them. You can go wide first, one level at a time, with a queue. Or you can go deep first with recursion, which means a function that calls itself on a smaller part, such as one branch. The same two walks also explore a grid, for example to count the islands on a map.`,
    sections: [
      {
        title: 'Words you will need, and the TreeNode struct',
        body: `Trees come with a handful of words. Here they are in one place, so you can come back to them:

- A **tree** is a set of nodes where every node has exactly one parent, except the top node.
- The **root** is that top node. It's the only node with no parent.
- In a **binary tree**, each node has at most two children, called \`left\` and \`right\`.
- A **leaf** is a node with no children.
- The **depth** of a tree is the number of nodes on the longest path from the root down to a leaf.

How does this look in C++? Just like a linked list node, with two links instead of one. \`left\` and \`right\` are pointers. As in the linked list lesson, a pointer is a variable that holds a node's memory address, and \`nullptr\` means there is no child.

\`\`\`cpp
struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

TreeNode* exampleTree() {               // the tree drawn below
    TreeNode* root = new TreeNode(3);
    root->left = new TreeNode(9);
    root->right = new TreeNode(20);
    root->right->left = new TreeNode(15);
    root->right->right = new TreeNode(7);
    return root;
}
\`\`\`

Here's the tree that \`exampleTree\` builds:

\`\`\`text
    3
   / \\
  9   20
     /  \\
    15   7
\`\`\`

This tree has depth 3, because the longest paths, 3 → 20 → 15 and 3 → 20 → 7, have three nodes. As with linked lists, interview code never deletes these nodes.`,
      },
      {
        title: 'DFS: go deep first, with recursion',
        body: `**Depth-first search**, or **DFS**, follows one branch all the way down before it comes back to try the next.

The natural way to write it is with recursion. A **recursive** function is one that calls itself on a smaller input. For a tree, the smaller input is a **subtree**: one child and everything below it.

But a function that keeps calling itself needs a place to stop. That's the **base case**. For trees, it's the empty subtree, \`nullptr\`.

\`\`\`cpp
int countNodes(TreeNode* node) {
    if (node == nullptr) return 0;          // base case: empty tree
    int left = countNodes(node->left);      // solve the left subtree
    int right = countNodes(node->right);    // solve the right subtree
    return left + right + 1;                // combine: both subtrees plus this node
}
\`\`\`

Read it as three steps: handle the empty tree, solve both subtrees, then combine. Most tree questions keep this exact shape and change only the combine line.

**Where does the memory go?** Here's the part that surprises almost everyone. Each unfinished call waits in memory until the calls it made, one for each child, have returned. The place where unfinished calls wait is the **call stack**. When the calls are recursive, people often call it the **recursion stack**.

So how much memory is that? One waiting call per node on the current path, which is O(h). Here h is the tree's **height**, the same count as its depth above. In a **balanced** tree, the two sides of every node have about the same height, and h is about log n. In a tree shaped like a line, h is n.

A very deep tree can overflow the call stack. DFS with an explicit \`stack<TreeNode*>\` avoids that, because it keeps waiting nodes in heap memory instead.`,
      },
      {
        title: 'BFS: go wide first, with a queue',
        body: `**Breadth-first search**, or **BFS**, visits every node at distance 1 from the start, then every node at distance 2, and so on. Think of ripples spreading out from a stone dropped in water.

Why a queue? Because nodes leave a queue in the order they were added. So the nodes you discover first, the closer ones, are handled first.

There's one extra trick when you need one level at a time. Save the queue size when a level starts, and pop exactly that many nodes. Everything pushed during that loop belongs to the next level.

\`\`\`cpp
int countLevels(TreeNode* root) {
    if (root == nullptr) return 0;
    queue<TreeNode*> q;
    q.push(root);
    int levels = 0;
    while (!q.empty()) {
        int size = q.size();               // nodes on this level, saved before pushing children
        for (int i = 0; i < size; i++) {
            TreeNode* node = q.front();
            q.pop();
            // visit node here
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        levels++;                          // one whole level is done
    }
    return levels;
}
\`\`\`

That code uses one new shorthand. \`if (node->left)\` means the same as \`if (node->left != nullptr)\`. A pointer used as a condition counts as false when it is null, and true otherwise.

**Which one should you use?** Listen for these signals:

- "level by level", "minimum number of steps", "nearest", or "shortest path" in a grid where every step costs the same: these point to BFS.
- "depth", "root-to-leaf path", "subtree" and "all paths" usually point to DFS.

Both visit each node once, so both take O(n) time.

**Grids are graphs too.** A **graph** is a set of nodes joined by connections, without the one-parent rule of a tree. A **grid** is a graph where each cell is a node, and its neighbors are the cells up, down, left and right. Here's the catch: you can walk in a circle on a grid, so you must mark cells as visited. Otherwise the walk goes back and forth forever.`,
      },
      {
        title: 'Practice the other two by hand',
        body: `Work through the worked example below first. Then solve these two on paper or in a plain editor.

1. **Maximum Depth of Binary Tree.** The depth is 1 plus the larger depth of the two subtrees, and an empty tree has depth 0. Write it with the DFS shape by changing only the combine line. \`countLevels\` already answers the same question with BFS, and for the example tree, both give 3.
2. **Binary Tree Level Order Traversal.** Return \`[[3], [9, 20], [15, 7]]\` for the example tree. Start from \`countLevels\` and make three changes:
   - Create an empty \`vector<int> level\` before the inner loop.
   - Push \`node->val\` into it at the "visit" comment.
   - Push \`level\` into the result after the inner loop.

   An empty tree returns an empty result, never \`[[]]\`.`,
      },
    ],
    example: {
      title: 'Worked problem: Number of Islands',
      steps: [
        `**Understand the problem.** The grid holds \`'1'\` for land and \`'0'\` for water. An island is a group of land cells connected up, down, left or right. Diagonal cells don't count as connected. Count the islands.

On LeetCode the grid is a \`vector<vector<char>>\` of up to 300 × 300 cells. Ask one question before you start: may you modify the grid? If not, keep a separate \`visited\` array.`,
        `**Brute force first.** For every land cell, search its whole island, and count the cell only if it's the first of its island in reading order. Each search can cover the grid, so with N = rows × cols cells this is O(N²). Where's the waste? Each island is searched once for every cell it contains.`,
        `**DFS that sinks each island.** Here's the idea. Scan the grid. When you find land, count one island, then turn every cell of it into water so it's never counted again.
\`\`\`cpp
void sink(vector<vector<char>>& grid, int r, int c) {
    int rows = grid.size(), cols = grid[0].size();
    if (r < 0 || r >= rows || c < 0 || c >= cols) return;  // outside the map
    if (grid[r][c] != '1') return;                         // water, or already sunk
    grid[r][c] = '0';                                      // mark as visited
    sink(grid, r + 1, c);
    sink(grid, r - 1, c);
    sink(grid, r, c + 1);
    sink(grid, r, c - 1);
}

int numIslands(vector<vector<char>>& grid) {
    if (grid.empty()) return 0;
    int count = 0;
    for (int r = 0; r < (int)grid.size(); r++) {
        for (int c = 0; c < (int)grid[0].size(); c++) {
            if (grid[r][c] == '1') {
                count++;            // a new island
                sink(grid, r, c);   // erase it so it is not counted again
            }
        }
    }
    return count;
}
\`\`\`
Notice where the marking happens: before the four recursive calls. What if you marked after them? Two neighboring cells would keep calling each other until the call stack overflowed, which usually crashes the program.`,
        `**Dry run** on this 3 × 3 grid:
\`\`\`text
1 1 0
0 1 0
0 0 1
\`\`\`

| the scan reaches | grid[r][c] | action | count |
|---|---|---|---|
| (0, 0) | '1' | sink (0, 0), which sinks (0, 1), which sinks (1, 1) | 1 |
| (0, 1) to (2, 1) | '0' | water, or already sunk | 1 |
| (2, 2) | '1' | sink (2, 2); its neighbors are all water | 2 |

Why is (2, 2) a separate island? It touches (1, 1) only diagonally.`,
        `**Complexity and edge cases.** Each cell is sunk at most once and checked at most five times, once by the scan and once from each neighbor. So the time is O(rows × cols).

The extra space is the recursion stack, and it can get big. With an all-land grid it reaches rows × cols calls. For 300 × 300 that's 90,000 nested calls and several megabytes of stack. That fits in the 8 MB stack a Linux program usually gets, and a build with the address sanitizer in WSL passed this case. But it overflows the 1 MB default stack of a Windows program.

BFS with a \`queue<pair<int, int>>\` avoids deep recursion. If you use it, mark a cell when you push it, or the same cell enters the queue many times.

Last, the edge cases: all water gives 0, all land gives 1, and a single row or column needs no special code.`,
      ],
      result: `\`numIslands\` returns 2 for the grid above. Why is one count per DFS correct? Each \`'1'\` the scan finds starts a new island, because sinking has already removed every land cell reachable from earlier islands. That's the invariant.`,
    },
    agentMistake: `Solve all three by hand first. Then ask an agent to review your code, to build test trees (empty, one node, line-shaped, full), and to rewrite your island DFS as BFS so you can compare the two.

In traversals an agent wrote, look for these three lines:

\`\`\`cpp
for (int i = 0; i < q.size(); i++) { /* ... */ }  // q.size() changes while you pop and push: levels mix
int cols = grid[0].size();                        // before checking grid.empty(): reads a row that does not exist
q.push({nr, nc});                                 // in a BFS that marks cells only when popped: duplicates
\`\`\`

Also question recursion on any input that can be deep, such as a line-shaped tree of 100,000 nodes. Small tests never show a stack overflow, so you have to think of it yourself.`,
    verify: `Here's a test file. The last grid, \`g3\`, is all land on purpose, because that gives the deepest recursion:

\`\`\`cpp
#include <cassert>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

// paste TreeNode, exampleTree, countLevels, sink and numIslands here

int main() {
    assert(countLevels(exampleTree()) == 3);
    assert(countLevels(nullptr) == 0);
    vector<vector<char>> g1 = {{'1', '1', '0'}, {'0', '1', '0'}, {'0', '0', '1'}};
    assert(numIslands(g1) == 2);
    vector<vector<char>> g2 = {{'0', '0'}, {'0', '0'}};
    assert(numIslands(g2) == 0);
    vector<vector<char>> g3(300, vector<char>(300, '1'));   // all land: the deepest recursion
    assert(numIslands(g3) == 1);
    cout << "all tests passed" << endl;                     // endl prints the line at once
}
\`\`\`

Add \`maxDepth\` and \`levelOrder\` asserts the same way. Built with \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\` on https://godbolt.org or in WSL, this passes. Where leak detection is on, as it is in WSL, a LeakSanitizer report for the tree nodes follows, and that's expected.

Now the interesting part. Built on Windows with the default 1 MB stack, the \`g3\` test usually crashes with a stack overflow. That's a real demonstration of why the BFS version is worth knowing.`,
    misconception: {
      claim: `Recursive DFS uses no extra memory, because you never create a stack or a queue yourself.`,
      correction: `Every recursive call that hasn't returned keeps a **frame** on the call stack. A frame is the block of memory that holds one call's local variables and the place to return to. For a tree, that's O(h) memory, where h is the height. For a line-shaped tree or an all-land grid, it grows to O(n).

So the memory is real. It's only hidden from your code. State it with the complexity, for example "O(n) time, and O(h) space for the recursion stack".`,
    },
    recap: [
      `DFS goes deep with recursion: handle \`nullptr\` as the base case, solve the subtrees, then combine.`,
      `BFS goes level by level with a queue. Save \`q.size()\` before the inner loop to keep the levels apart.`,
      `A grid is a graph of cells. Mark a cell visited before exploring its neighbors, and count the recursion stack in the space cost.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `In \`countLevels\`, why save \`int size = q.size();\` before the inner loop instead of writing \`for (int i = 0; i < q.size(); i++)\`?`,
        answer: `Because the inner loop changes the queue while it runs. It pops nodes of the current level and pushes their children, so \`q.size()\` keeps changing. A loop that rereads it stops at the wrong place and mixes two levels. A level-order version written that way returns \`[[3, 9], [20, 15], [7]]\` for the example tree.

Saving the size first fixes how many nodes belong to the current level. It's easy to think this is only a speed optimization, but it changes the result.`,
      },
      {
        kind: 'scenario',
        question: `The interviewer gives you a 1000 × 1000 grid that is all land. Your recursive \`sink\` crashes, although every small test passed. Why, and what do you change?`,
        answer: `The recursion can go about a million calls deep, one frame per land cell on the current path, and that overflows the call stack. Small tests never got deep enough to show it.

Switch to BFS with a \`queue<pair<int, int>>\`, or to DFS with an explicit \`stack\`. Both keep waiting cells in heap memory, which is far larger. Mark each cell as water when you push it, so it never enters twice. Time stays O(rows × cols). Changing \`int\` to \`long long\` is a tempting fix, but it does nothing for recursion depth.`,
      },
      {
        kind: 'transfer',
        question: `Minimum Depth of Binary Tree asks for the number of nodes on the shortest root-to-leaf path. Which traversal fits, and what is the trap if you copy your maximum depth code and swap \`max\` for \`min\`?`,
        answer: `BFS fits well. Go level by level, and return the level number as soon as you pop a leaf. Deeper levels are then never visited.

Now the trap with \`1 + min(left, right)\`. Picture a root with only a left child. The empty right side returns 0, so the answer becomes 1. But the root isn't a leaf, and the correct answer is 2. A DFS version must ignore a missing child and use only the side that exists.`,
      },
    ],
    sources: [
      { title: 'LeetCode 200: Number of Islands', url: 'https://leetcode.com/problems/number-of-islands/' },
      { title: 'LeetCode 102: Binary Tree Level Order Traversal', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/' },
      { title: 'cppreference: std::queue', url: 'https://en.cppreference.com/w/cpp/container/queue' },
    ],
  },
  'coding-search': {
    minutes: 46,
    problem: `Let's play a game. I pick a number between 1 and 1,000,000, and you guess. After each guess I only say "higher" or "lower". What's your strategy?

If you always guess the middle of what's left, you need at most 20 guesses. Binary search does the same thing on a sorted array. The idea is simple, and that's the trap. The bugs live at the boundaries: a loop condition that's off by one, a \`mid\` that never moves, or an infinite loop on two elements.`,
    sections: [
      {
        title: 'When to reach for binary search',
        body: `**Signals in the problem statement:**

- the array is sorted, or sorted and then rotated
- the problem asks for O(log n)
- you need the first or last position of something
- the answer is a number where "if x works, every bigger x works too", such as the smallest speed that finishes a job in time

Why is it so fast? Each step halves the range that's left. So the step count is how many times you can halve n, which is about 20 for a million elements. That's O(log n). A linear scan, O(n), may need a million steps.

**The invariant keeps you honest.** An **invariant** is a statement that's true before every loop step. In binary search it says where the answer can still be, for example "if the target exists, it is inside the current range". Every update must do two things: keep the invariant true, and make the range smaller. Miss the first and you lose the answer. Miss the second and the loop never ends.`,
      },
      {
        title: 'Two range styles, and why mixing them breaks',
        body: `Many of the classic binary search bugs come from mixing two styles of range. So let's name them:

- In a **closed** range \`[lo, hi]\`, both \`lo\` and \`hi\` are still candidates.
- In a **half-open** range \`[lo, hi)\`, \`lo\` is a candidate and \`hi\` is not. It works like the loop \`for (int i = lo; i < hi; i++)\`, which visits \`lo\` and stops before \`hi\`.

Pick one style, and keep all four parts consistent with it: the start, the loop condition and both updates.

| | Closed \`[lo, hi]\` | Half-open \`[lo, hi)\` |
|---|---|---|
| typical use | find an exact value | find the first position where a condition becomes true |
| start | \`lo = 0, hi = n - 1\` | \`lo = 0, hi = n\` |
| loop | \`while (lo <= hi)\` | \`while (lo < hi)\` |
| go right | \`lo = mid + 1\` | \`lo = mid + 1\` |
| go left | \`hi = mid - 1\` | \`hi = mid\` |
| when it ends | \`lo > hi\`: the range is empty, the target is absent | \`lo == hi\`: that position is the answer |

The half-open style gives the classic **lower bound**. A lower bound is the first index whose value is at least the target.

\`\`\`cpp
// First index whose value is >= target, or nums.size() if there is none.
// Invariant: everything before lo is < target; everything from hi on is >= target.
int lowerBound(const vector<int>& nums, int target) {
    int lo = 0, hi = nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < target) lo = mid + 1;   // mid is too small: the answer is to its right
        else hi = mid;                          // mid is >= target: the answer is mid or to its left
    }
    return lo;                                  // lo == hi: the boundary between the two zones
}
\`\`\`

**What mixing looks like.** Here are the two classic bugs:

- \`hi = n\` with \`lo <= hi\` reads \`nums[n]\`, one past the end.
- \`hi = mid\` with \`lo <= hi\` loops forever once \`lo == hi\` and the search goes left, because then \`mid\` equals \`hi\`, and \`hi = mid\` changes nothing.

**Why \`lo + (hi - lo) / 2\`?** It equals \`(lo + hi) / 2\`, but it's safer. \`lo + hi\` can pass the \`int\` limit of 2,147,483,647 when you search over large answer values instead of indexes.

And why does the half-open loop always end? While \`lo < hi\`, half the gap, rounded down, is smaller than the gap. So \`mid\` lands at \`lo\` or later, and before \`hi\`. Then \`lo = mid + 1\` moves \`lo\` up, and \`hi = mid\` moves \`hi\` down. Either way, the range shrinks.

To check your own version, compare it with the library one, \`lower_bound\` from \`<algorithm>\`. It returns an iterator, not an index. Subtracting \`v.begin()\` turns it into an index, because the difference between two vector iterators is the number of elements between them: \`lower_bound(v.begin(), v.end(), target) - v.begin()\`.`,
      },
      {
        title: 'Practice Binary Search by hand',
        body: `Solve this one by hand before you read the harder worked example below.

**Binary Search.** Given a sorted array of distinct integers and a target, return the target's index or -1, in O(log n). Write it twice, once in each style:

1. **Closed style.** Return \`mid\` on a match. Otherwise move \`lo\` or \`hi\` past \`mid\`.
2. **With \`lowerBound\`.** Call it to get \`i\`, then return \`i\` if \`i < n && nums[i] == target\`, else -1. The \`i < n\` test comes first, so \`nums[n]\` is never read.

Check yourself: on \`[-1, 0, 3, 5, 9, 12]\` with target 9, the closed version checks index 2, then 4, and returns 4. Then test targets below and above every element, at each end, and a one-element array.`,
      },
    ],
    example: {
      title: 'Worked problem: Search in Rotated Sorted Array',
      steps: [
        `**Understand the problem.** A sorted array of distinct values was rotated at an unknown point. So \`[0, 1, 2, 4, 5, 6, 7]\` might become \`[4, 5, 6, 7, 0, 1, 2]\`. Return the index of \`target\`, or -1, in O(log n).

Ask two questions. Are the values distinct? Yes, and that matters, because repeats make it harder. May the array be unrotated? Yes.`,
        `**Brute force first.** A linear scan is O(n) time and O(1) space. It's correct, but it ignores both the O(log n) requirement and the sorted structure.`,
        `**Key observation.** Cut the range at \`mid\`. At least one half, \`[lo, mid]\` or \`[mid, hi]\`, is sorted, because the rotation point lies in at most one of them.

How do you know which? If \`nums[lo] <= nums[mid]\`, the left half is sorted. And in a sorted half, two comparisons tell you whether the target lies inside it. If it does, search there. Otherwise, search the other half. Each step still halves the range.
\`\`\`cpp
int search(const vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;          // closed range [lo, hi]
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) {                 // left half [lo, mid] is sorted
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {                                     // right half [mid, hi] is sorted
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}
\`\`\``,
        `**Dry run** with \`nums = [4, 5, 6, 7, 0, 1, 2]\` and \`target = 0\`:

| lo | hi | mid | nums[mid] | sorted half | is 0 inside it? | next |
|---|---|---|---|---|---|---|
| 0 | 6 | 3 | 7 | left, values 4 to 7 | no | lo = 4 |
| 4 | 6 | 5 | 1 | left, values 0 to 1 | yes | hi = 4 |
| 4 | 4 | 4 | 0 | found | | return 4 |

Now the close alternative: write \`nums[lo] < nums[mid]\` instead of \`<=\`. Try \`[3, 1]\` with target 1. At the start \`lo = mid = 0\`, and \`3 < 3\` is false. So the code treats \`[3, 1]\` as a sorted right half, decides 1 isn't inside it, sets \`hi = -1\`, and returns -1.

Why is \`<=\` right? When \`lo == mid\`, the left half is one element, and one element is always sorted.`,
        `**Complexity and edge cases.** The range halves every step, so the time is O(log n) and the extra space is O(1). Test one element (found and not found), an unrotated array, a two-element rotated array such as \`[3, 1]\`, and a target at either end.

What if values could repeat? Then \`nums[lo] == nums[mid]\` no longer tells you which half is sorted. Say so, and ask the interviewer.`,
      ],
      result: `\`search([4, 5, 6, 7, 0, 1, 2], 0)\` returns 4 after three steps. Each step throws away only a half that can't contain the target. So the invariant, "if the target exists, it is in \`[lo, hi]\`", holds until the target is found or the range is empty.`,
    },
    agentMistake: `Solve both by hand first, with a dry run on paper. Then ask an agent to review your code, to list boundary cases, and to explain the other approach, which finds the rotation point first.

In binary search an agent wrote, check every line against one range style. These are the usual suspects:

\`\`\`cpp
int lo = 0, hi = nums.size();      // a half-open start...
while (lo <= hi) { /* ... */ }     // ...with a closed loop: reads nums[n]
int mid = (lo + hi) / 2;           // overflows once lo + hi passes 2,147,483,647
if (nums[lo] < nums[mid]) { /* ... */ }  // rotated search: fails on [3, 1] with target 1
\`\`\`

Here's the frustrating part: these bugs survive the examples in the problem statement. A random test against a linear scan, shown below, finds them in seconds.`,
    verify: `So how do you find a bug that the examples miss? Compare your function with a linear scan on many small random inputs. The linear scan is too simple to get wrong. If the two ever disagree, \`assert\` stops the program, and you can print that input.

\`\`\`cpp
#include <algorithm>
#include <cassert>
#include <cstdlib>
#include <iostream>
#include <vector>
using namespace std;

// paste search here

int main() {
    for (int trial = 0; trial < 10000; trial++) {
        int n = rand() % 8;                              // sizes 0 to 7, including empty
        vector<int> v(n);
        for (int i = 0; i < n; i++) v[i] = i * 2;        // sorted and distinct
        int k = (n > 0) ? rand() % n : 0;
        rotate(v.begin(), v.begin() + k, v.end());       // rotate left by k places
        int target = rand() % 17 - 2;                    // includes values that are missing
        int expected = -1;
        for (int i = 0; i < n; i++) if (v[i] == target) expected = i;
        assert(search(v, target) == expected);
    }
    cout << "all tests passed\\n";
}
\`\`\`

Run it on https://godbolt.org with \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\`. Then change the \`<=\` in your rotated check to \`<\`, and run again. The assert fires long before the 10,000 trials finish. That's why a random test is worth the five minutes it takes to write.`,
    misconception: {
      claim: `Binary search only works on a fully sorted array.`,
      correction: `Binary search needs one thing: a test that tells you which half can't contain the answer. A sorted array gives that test directly. In a rotated array, one half is always sorted, and that's enough to discard the other half.

The same idea even works without an array, on a range of possible answers. If "speed x finishes in time" holds for every x above some value, you can binary search for the smallest such x.`,
    },
    recap: [
      `Binary search keeps an invariant about where the answer can be, and halves the range at every step. That gives O(log n).`,
      `Choose closed \`[lo, hi]\` or half-open \`[lo, hi)\`, and keep the start, the loop condition and both updates consistent with that choice.`,
      `Write \`mid = lo + (hi - lo) / 2\`, and test the boundaries: empty, one element, two elements and both ends.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Why write \`mid = lo + (hi - lo) / 2\` instead of \`mid = (lo + hi) / 2\`?`,
        answer: `Both give the same value when nothing overflows. But \`lo + hi\` is computed first, and if both are above about 1.07 billion, the sum passes the \`int\` limit of 2,147,483,647.

Signed overflow is undefined behavior, which means the C++ standard sets no rule for the result. In practice \`mid\` can turn negative. This happens when you search over large answer values instead of indexes. \`hi - lo\` can't overflow when both are non-negative. You might also suspect that the two forms round differently. They don't: for non-negative values, both round down.`,
      },
      {
        kind: 'scenario',
        question: `A teammate's lower bound uses \`while (lo < hi)\` with \`hi = nums.size()\`. They change \`hi = mid\` to \`hi = mid - 1\` "to make it faster". What breaks? Give an input.`,
        answer: `In this loop, \`nums[mid] >= target\` means \`mid\` itself may be the answer. So \`hi = mid - 1\` can throw it away.

Take \`nums = [1, 3, 5]\` and \`target = 3\`. With \`lo = 0\` and \`hi = 3\`, \`mid = 1\`. \`nums[1] = 3\` is not less than 3, so \`hi\` becomes 0. The loop ends and returns 0, but the first value at least 3 is at index 1. And it isn't meaningfully faster either: both versions are O(log n).`,
      },
      {
        kind: 'transfer',
        question: `Find Minimum in Rotated Sorted Array (distinct values): how do you binary search for the smallest value?`,
        answer: `Use \`while (lo < hi)\` with \`lo = 0\` and \`hi = n - 1\`, and compare \`nums[mid]\` with \`nums[hi]\`:

- If \`nums[mid] > nums[hi]\`, the drop to the minimum is right of \`mid\`, so \`lo = mid + 1\`.
- Otherwise, the minimum is at \`mid\` or left of it, so \`hi = mid\`.

The invariant is "the minimum is in \`[lo, hi]\`", and the loop ends with \`lo == hi\` on it. On \`[3, 4, 5, 1, 2]\` it checks 5 (go right), then 1 (keep it with \`hi = mid\`), and returns 1.

A common slip is to compare with \`nums[lo]\` instead. On an unrotated array such as \`[1, 2, 3]\`, \`nums[mid] > nums[lo]\` sends the search right and misses the minimum at index 0.`,
      },
    ],
    sources: [
      { title: 'LeetCode 704: Binary Search', url: 'https://leetcode.com/problems/binary-search/' },
      { title: 'LeetCode 33: Search in Rotated Sorted Array', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/' },
      { title: 'cppreference: std::lower_bound', url: 'https://en.cppreference.com/w/cpp/algorithm/lower_bound' },
    ],
  },
  'coding-talk': {
    minutes: 26,
    problem: `Picture two candidates who write the same correct code. The first types in silence for 20 minutes and says "done". The second asks two questions, names a slow solution and its cost, explains a faster idea, and finds a bug by tracing an example before the interviewer points it out.

Who makes the stronger impression? Usually the second one, by a wide margin. The reason is simple: the interviewer can only grade the thinking you say out loud. This lesson gives you a plan for the round and the words to carry it out.`,
    sections: [
      {
        title: 'Eight steps for a 45-minute round',
        body: `Here's a rough plan for a 45-minute round with one problem. The times are a guide, not a rule.

1. **Clarify (2 to 3 minutes).** Repeat the problem in your own words. Then ask about input size, value ranges, negatives, duplicates, empty input, whether the input is sorted, whether you may modify it, and the output format.
2. **Examples (2 minutes).** Write one normal example and one edge case, and work out the expected output by hand.
3. **Brute force (2 minutes).** Describe the simplest correct solution and its cost. You usually don't need to code it.
4. **Optimize (5 to 10 minutes).** Name the work the brute force repeats, and look for a pattern signal. Then ask, "Does this approach sound good before I code it?"
5. **State the complexity.** Give the time and the extra space in Big-O. As a reminder, **Big-O** describes how cost grows with the input size n, keeping only the fastest-growing part.
6. **Code (about 15 minutes).** Narrate in short phrases, with clear names and small helpers. If your loop relies on an invariant, say it. An **invariant** is a fact that's true at the start of every iteration.
7. **Test (5 minutes).** Do a dry run. A **dry run** means tracing the code on your example line by line and writing down the variable values. Then check the edge cases from step 1.
8. **Tradeoffs (2 minutes).** Talk about memory against time, what changes for much larger input, and what you would add in production.

**How fast is fast enough?** Use the constraints to pick a target. A simple C++ loop does very roughly 100 million basic steps per second. So if n can reach 100,000, O(n²) means about 10 billion steps, which is too slow, and you should aim for O(n log n) or O(n). If n is at most 1,000, O(n²) is fine.`,
      },
      {
        title: 'Phrases you can use',
        body: `It's much easier to talk under pressure when you already have the words. Here are sentences for each step. Say them your own way. And notice that, apart from the clarifying questions, each one names a cost, a reason or a change.

| Step | What you can say |
|---|---|
| Clarify | "Can the array be empty? How large can n get? Can values be negative?" |
| Brute force | "The simplest approach checks every pair. That is O(n²) time and O(1) space." |
| Optimize | "The brute force searches for the partner again and again. A hash map makes that lookup O(1) on average." |
| Unsure of syntax | "I don't remember whether C++17 has \`contains\`, so I'll use \`count\`, which returns 0 or 1." |
| Found a bug | "I insert before I look up, so index 0 can pair with itself. I'll swap these two lines." |
| Tradeoffs | "This uses O(n) extra memory. If memory were tight, I could sort and use two pointers in O(n log n)." |`,
      },
      {
        title: 'When you are stuck, and how to use a hint',
        body: `Everyone gets stuck sometimes, strong candidates included. What matters is what you do next.

**When you're stuck:**

- **Keep talking.** A silent minute gives the interviewer nothing to grade and no way to help.
- **Go back to the brute force and name its repeated work.** Repeated searching suggests a hash map. Summing the same ranges again suggests a running sum or a window. A **running sum** is a total you update as you go.
- **Run through the signals.** Each one points to a pattern from this module:
  - sorted input: binary search or two pointers
  - "contiguous": a sliding window
  - "pairs" or "count": a hash map
  - "most recent unmatched": a stack, which hands back the last item added first. The stack lesson covers it.
  - "level" or "fewest steps": BFS, short for breadth-first search, which visits a tree or a grid one level at a time. The trees lesson covers it.
- **Solve a tiny example by hand**, and watch what you do.
- **Ask a specific question**, such as "Would it help to sort the array first?" A vague "What should I do?" shows no reasoning.

**When the interviewer gives a hint:** repeat it in your own words. Then say what it changes in your plan, including the new complexity, and continue. A short "thanks, that helps" is enough. Don't pretend you already had the idea.

**When you forget syntax:** if a C++ function name slips your mind, say so, and write a clear helper or the closest call you know. A small syntax slip usually costs less than a long silence.`,
      },
    ],
    example: {
      title: 'Sample transcript: Contains Duplicate',
      steps: [
        `**Clarify.**
Interviewer: "Given an integer array, return true if any value appears at least twice."
You: "Can it be empty, and how large can it be? May I modify it?"
Interviewer: "It can be empty, up to 100,000 elements, and please don't modify it."

Keep that last answer in mind. It decides the tradeoff at the end.`,
        `**Examples and brute force.**
You: "1, 2, 3, 1 gives true; 1, 2, 3 and the empty array give false. Comparing every pair is O(n²) time and O(1) space, about 5 billion comparisons at 100,000 elements, so too slow."`,
        `**Optimize and agree.**
You: "Sorting a copy puts equal values side by side, in O(n log n) time plus O(n) space for the copy. A hash set is faster. I check whether each value is already in the set, then insert it. That's O(n) on average, with O(n) space. Shall I code the hash set?"
Interviewer: "Go ahead."

Notice the question at the end. You agree on the plan before you spend 15 minutes coding it.`,
        `**Code while narrating.**
\`\`\`cpp
bool containsDuplicate(const vector<int>& nums) {
    unordered_set<int> seen;            // values before the current one
    for (int x : nums) {
        if (seen.count(x)) return true; // already seen: a duplicate
        seen.insert(x);
    }
    return false;
}
\`\`\`
You: "I take the vector by const reference, so it is neither copied nor changed."`,
        `**Test out loud.**
You: "Tracing 1, 2, 3, 1: the set grows to {1, 2, 3}, then the last 1 is found, so true. Empty skips the loop and returns false; one element returns false too."
Interviewer: "What if memory is limited?"
You: "If I could modify the array, I'd sort it in place and compare neighbors: O(n log n) time and very little extra memory. Since I can't, I'd keep the set, or ask whether a copy is acceptable."`,
      ],
      result: `Look at what the candidate showed before saying "done": the constraints, two approaches with their costs, agreement before coding, a dry run and two edge cases. The code is eight lines. Most of what the interviewer graded happened around it.`,
    },
    agentMistake: `Once you've practiced the patterns by hand, an agent makes a decent mock interviewer. Ask it: "Act as an interviewer. Give me one medium problem. Do not show code. Give a hint only when I ask, one sentence each." Solve it out loud or in writing. Then ask it to grade your transcript against the eight steps and to list the edge cases you skipped.

But watch where it falls short of a real interviewer:

- It may accept "it's fast" where a real interviewer would ask for the Big-O.
- Its "hint" may be the whole solution.
- When it reviews code, it may praise hidden O(n²) work, such as \`v.erase(v.begin())\` or \`find\` on a vector inside a loop.
- It may miss an unsigned \`size() - 1\` that wraps around, or an \`operator[]\` lookup that inserts keys.

So check its review against the trap lists in the earlier lessons.`,
    verify: `How do you know you're getting better? Practice under real conditions, then review yourself:

- Solve one problem in 45 minutes in a plain text editor with no autocomplete and no AI, talking the whole time. Record your screen and voice.
- Play it back and tick off the eight steps. Note every silence longer than a minute, and what you could have said instead.
- Paste the final code into https://godbolt.org with \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\`, and add the asserts you named while testing. A bug your spoken dry run missed shows up here.
- Practice at least once with a classmate as the interviewer. A person interrupts and follows up in ways an agent rarely does.`,
    misconception: {
      claim: `Reaching the optimal solution quickly is all that counts, and talking only slows you down.`,
      correction: `In an intern or new-graduate round, interviewers usually score four things together: problem solving, communication, code quality and testing.

Now compare two candidates. The silent one with optimal code and one unnoticed bug gives little evidence for the first two, and fails the last. The one who states a brute force, improves it, and catches their own bug in a dry run shows all four, even after a hint.`,
    },
    recap: [
      `Follow clarify, examples, brute force, optimize, complexity, code, test and tradeoffs, and say each step out loud.`,
      `Pick a target complexity from the constraints. About 100 million simple steps per second is a useful rough limit.`,
      `When stuck, name the brute force's repeated work and check the pattern signals. When given a hint, restate it, connect it to your plan, and continue.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `The interviewer says n can be up to 100,000. Is an O(n²) solution fast enough? Explain with numbers.`,
        answer: `Probably not. O(n²) is about 10 billion basic steps. At roughly 100 million per second, that's around 100 seconds, while typical limits are a second or two. Aim for O(n log n), about 1.7 million steps here, or O(n).

Still mention the O(n²) brute force first, as a starting point. Don't answer "yes, computers are fast". Growing from n to n² matters far more than the machine.`,
      },
      {
        kind: 'scenario',
        question: `Ten minutes in, you have a brute force and no faster idea, and you have been silent for two minutes. What do you do next?`,
        answer: `Start talking again. State the brute force and its cost, then name the work it repeats. Go through the signals out loud: is the input sorted, is the answer a contiguous range, am I searching for a partner? Try a tiny example by hand. If nothing appears, ask a specific question, such as "Would sorting help here?"

The tempting wrong move is to keep thinking in silence until you have a full answer. That leaves the interviewer nothing to grade and no chance to help.`,
      },
      {
        kind: 'transfer',
        question: `For a pair-sum problem, the interviewer hints, "What if the array were sorted?" How do you use the hint, and what new issue appears if the problem asks for the original indexes?`,
        answer: `First restate it: "If it were sorted, I could put a pointer at each end, move the left one when the sum is too small and the right one when it is too large." Then give the cost. Sorting is O(n log n) and the scan is O(n) with O(1) extra space, against O(n) time and O(n) space for the hash map.

Now the new issue. Sorting moves elements, so the original indexes are lost. The fix is to sort (value, original index) pairs and return the stored indexes. The mistake to avoid is returning positions in the sorted array as if they were the original ones.`,
      },
    ],
    sources: [
      { title: 'Tech Interview Handbook: coding interview cheatsheet', url: 'https://www.techinterviewhandbook.org/coding-interview-cheatsheet/' },
      { title: 'NeetCode practice', url: 'https://neetcode.io/practice' },
    ],
  },
};
