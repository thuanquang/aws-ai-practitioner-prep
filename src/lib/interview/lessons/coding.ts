import type { InterviewLessonSet } from '../lesson-types';

/**
 * Module 9, "Coding round, by hand": a C++ survival kit, six patterns with a worked
 * problem each, and how to talk through the round. All C++ targets C++17.
 */
export const codingLessons: InterviewLessonSet = {
  'coding-basics': {
    minutes: 40,
    problem: 'The OPSWAT coding round may ask you to write C++ in a plain editor, with no autocomplete and no AI tool. You can already solve easy problems in Python. In C++ you may still stall on which `#include` you need, how to check whether a key is in a map, or why `v.size() - 1` suddenly becomes a huge number. This lesson gives you the small part of C++ that covers most interview problems, next to the Python you already know.',
    sections: [
      {
        title: 'A program skeleton, headers and input',
        body: `Each \`#include\` line makes part of the standard library visible, much like \`import\` in Python. These headers cover this whole module:

\`\`\`cpp
#include <iostream>       // cin, cout
#include <vector>         // vector: Python list
#include <string>         // string
#include <unordered_map>  // unordered_map: Python dict
#include <unordered_set>  // unordered_set: Python set
#include <algorithm>      // sort, reverse, max, min, lower_bound
#include <queue>          // queue, priority_queue
#include <stack>          // stack
using namespace std;

int main() {
    int n;
    cin >> n;                        // read one integer, skipping spaces and newlines
    vector<int> nums(n);             // n zeros
    for (int i = 0; i < n; i++) cin >> nums[i];
    long long total = 0;
    for (int x : nums) total += x;
    cout << total << '\\n';
    return 0;
}
\`\`\`

\`using namespace std;\` lets you write \`vector\` instead of \`std::vector\`. Production code avoids it, especially in header files, because its hundreds of names can clash with yours, such as a function you call \`count\`. In an interview it saves typing. Say once, "In production I would write \`std::\`", and follow the interviewer if they prefer \`std::\`.

You may see \`#include <bits/stdc++.h>\`, which includes everything. It works only with GCC's standard library, not with Microsoft's compiler, so list the headers yourself if you are unsure.

**Reading input.** \`cin >> x\` reads one value and stops at whitespace. \`while (cin >> x)\` reads until the input ends. \`getline(cin, line)\` reads a whole line. After \`cin >> n\` the newline is still waiting, so call \`cin.ignore()\` once before the first \`getline\`.`,
      },
      {
        title: 'Containers next to Python',
        body: `**Time complexity** describes how running time grows with the input size n. **Big-O** notation keeps only the fastest-growing part. O(1) is constant, O(log n) grows very slowly, O(n) grows in proportion to n, and O(n log n) is the cost of sorting.

\`\`\`cpp
vector<int> v;                 // v = []
v.push_back(3);                // v.append(3)
v.push_back(5);
int n = v.size();              // len(v), stored in a signed int
int last = v.back();           // v[-1], only when v is not empty
vector<vector<int>> grid(3, vector<int>(4, 0));  // [[0] * 4 for _ in range(3)]
grid[1][2] = 7;

string s = "hello";
s += '!';                      // s += "!"
char c = s[1];                 // 'e', a char, which is a small integer
string part = s.substr(1, 3);  // "ell": start at index 1, take 3 chars (Python s[1:4])
int letter = c - 'a';          // 4: the position of 'e' in the alphabet
string t = to_string(42);      // str(42)
int k = stoi("42");            // int("42")

unordered_map<string, int> freq;        // freq = {}
freq["apple"]++;                        // a missing key is created with 0, then becomes 1
bool hasPear = freq.count("pear") > 0;  // "pear" in freq; count returns 0 or 1
auto it = freq.find("apple");           // an iterator to the entry, or freq.end()
if (it != freq.end()) cout << it->first << ' ' << it->second << '\\n';
for (const auto& [key, value] : freq) cout << key << ' ' << value << '\\n';  // .items(), C++17

unordered_set<int> seen;       // seen = set()
seen.insert(4);                // seen.add(4)
pair<int, string> p = {3, "abc"};  // p = (3, "abc"); read p.first and p.second
\`\`\`

- \`freq[key]\` (called \`operator[]\`) **inserts** the key with a default value, 0 for numbers, when it is missing. That is handy for counting and a bug when you only wanted to check, because \`if (freq["pear"] > 0)\` adds "pear" to the map. Check with \`count\` or \`find\`. \`freq.contains("pear")\` needs C++20, and the platform may compile with C++17.
- An **iterator** points at one element, like a bookmark. \`it->first\` is the key, \`it->second\` the value, and \`freq.end()\` means "not found".
- \`unordered_map\` keeps no order. \`map\` (header \`<map>\`) keeps keys sorted and costs O(log n) per operation instead of O(1) on average.
- \`c - 'a'\` gives 0 for 'a' up to 25 for 'z'. For lowercase-only input, \`int count[26] = {};\` (26 zeros) can replace a map.`,
      },
      {
        title: 'Loops, references and sorting with a lambda',
        body: `\`\`\`cpp
struct Point {                 // like a small Python dataclass
    int x;
    int y;
};                             // the semicolon after a struct is required

void loopsAndSorting(vector<int>& v, vector<string>& words, vector<Point>& pts) {
    for (int x : v) cout << x;               // x is a copy: fine for small types like int
    for (auto& w : words) w += "!";          // auto& is a reference: changes the real strings
    for (const auto& w : words) cout << w;   // read-only reference: no copy of each string

    sort(v.begin(), v.end());                                      // ascending
    sort(v.begin(), v.end(), [](int a, int b) { return a > b; });  // descending
    sort(pts.begin(), pts.end(), [](const Point& a, const Point& b) {
        if (a.x != b.x) return a.x < b.x;    // x ascending
        return a.y > b.y;                    // ties: y descending
    });
}
\`\`\`

- \`auto\` lets the compiler work out the type. \`&\` makes a **reference**, another name for the same object. Without it, each loop step works on a copy, so changes are lost and every string is copied.
- \`[](int a, int b) { return a > b; }\` is a **lambda**, an unnamed function like Python's \`lambda\`. A sort comparator answers "should \`a\` come before \`b\`?", while Python's \`key=\` returns a value to sort by.
- The comparator must return \`false\` when \`a\` and \`b\` are equal. Writing \`<=\` breaks that rule and causes **undefined behavior**, which means the C++ standard sets no rule for what happens. The program may crash, sort wrongly, or seem to work.
- A parameter \`const vector<int>& nums\` reads without copying, \`vector<int>& nums\` can change the caller's vector, and \`vector<int> nums\` copies it on every call.`,
      },
      {
        title: 'Traps for Python developers',
        body: `| Python habit | What C++ does | Write this instead |
|---|---|---|
| \`-7 // 2\` is -4, \`-7 % 2\` is 1 | \`-7 / 2\` is -3 (rounds toward zero), \`-7 % 2\` is -1 | handle negatives on purpose; \`7 / 2.0\` gives 3.5 |
| integers never overflow | \`int\` stops at 2,147,483,647; going past it is undefined behavior | \`long long\` (at least 64 bits), and cast before multiplying: \`(long long)a * b\` |
| \`len(v) - 1\` is -1 for an empty list | \`v.size()\` is \`size_t\`, an unsigned type that cannot be negative, so \`v.size() - 1\` wraps to 18446744073709551615 | \`int n = v.size();\`, then \`n - 1\` |
| \`v[-1]\` is the last item | \`v[-1]\` reads outside the vector (undefined behavior) | \`v.back()\`, or \`v[n - 1]\` after checking \`n > 0\` |
| \`b = a\` shares one list | \`vector<int> b = a;\` copies every element | pass \`const vector<int>&\` |
| \`x = st.pop()\` | \`pop()\` on a \`stack\` or \`queue\` returns \`void\` | \`int x = st.top(); st.pop();\` |
| a new variable has a value | \`int sum;\` holds garbage | \`int sum = 0;\` |
| \`'a'\` and \`"a"\` are both strings | \`'a'\` is a \`char\` and \`"a"\` is a string; \`s[0] == "h"\` does not compile | compare a \`char\` with \`'h'\` |

With an empty \`v\`, the loop \`for (int i = 0; i < v.size() - 1; i++)\` runs, because \`i\` is compared with a huge unsigned number, and \`v[0]\` reads memory that does not exist. Compile with \`-Wall\` and the compiler warns about the signed and unsigned comparison. This module writes \`int n = v.size();\` or \`(int)v.size()\` to avoid it.`,
      },
    ],
    example: {
      title: 'Count words and print the most frequent first',
      steps: [
        '**Plan in Python first.** Read n, then n words. Print each distinct word with its count, higher counts first and ties alphabetically. In Python: `freq = Counter(words)`, then `sorted(freq.items(), key=lambda p: (-p[1], p[0]))`. In C++, `Counter` becomes an `unordered_map<string, int>` filled with `freq[w]++`, and the sort becomes a vector of pairs with a comparator.',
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

    vector<pair<string, int>> items(freq.begin(), freq.end());
    sort(items.begin(), items.end(), [](const pair<string, int>& a, const pair<string, int>& b) {
        if (a.second != b.second) return a.second > b.second;  // higher count first
        return a.first < b.first;                              // ties: A to Z
    });

    for (const auto& [word, times] : items) cout << word << ' ' << times << '\\n';
    return 0;
}
\`\`\`
Here \`operator[]\` creating a 0 is what you want. The map has no order, so you copy its pairs into a vector and sort that.`,
        '**Run it.** Input `5`, then `banana apple banana cherry apple`. `freq` holds banana 2, apple 2 and cherry 1 in an unknown order. The comparator puts both count-2 words first, and apple before banana because their counts tie.',
        '**Try the close alternative.** Write the input loop as `for (auto w : words) cin >> w;`, without `&`. Each word goes into a temporary copy, `words` stays five empty strings, the map becomes {"": 5}, and the program prints " 5".',
      ],
      result: `The program prints \`apple 2\`, \`banana 2\` and \`cherry 1\`. The comparator's \`a.second > b.second\` orders by count and \`a.first < b.first\` breaks the tie. The \`&\` in the input loop is what makes \`cin\` fill the vector itself.`,
    },
    agentMistake: `After you write a solution by hand, an agent is a useful reviewer. Paste your code and ask, "Find bugs and undefined behavior. Do not rewrite it." Then ask for edge-case inputs: empty input, one element, the largest allowed values. In code an agent wrote, look for traps that compile and pass small tests:

\`\`\`cpp
if (freq[key] > 0) { /* ... */ }                     // inserts key with 0 when it is missing
for (int i = 0; i < v.size() - 1; i++) { /* ... */ } // runs on an empty v and reads v[0]
int total = 0;                                      // overflows once the sum passes about 2.1 billion
if (freq.contains(key)) { /* ... */ }                // C++20 only
\`\`\`

Also look for hidden O(n²) work: \`v.erase(v.begin())\` in a loop shifts every remaining element each time, and \`find(v.begin(), v.end(), x)\` scans the whole vector on every call.`,
    verify: `Put checks in \`main\` with \`assert\` from \`<cassert>\`. If a check is false, the program stops and prints the failing line.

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
    assert(sumOf({}) == 0);                                   // empty input
    assert(sumOf({5}) == 5);                                  // one element
    assert(sumOf({2000000000, 2000000000}) == 4000000000LL);  // past the int limit
    cout << "all tests passed\\n";
}
\`\`\`

Run it on Compiler Explorer, https://godbolt.org. Choose C++ and an x86-64 gcc compiler, set the compiler options to \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\`, and turn on "Execute the code" in the compiler pane's Output menu. \`-Wall -Wextra\` add warnings, such as signed and unsigned comparisons. \`-fsanitize=address,undefined\` turns on two sanitizers, the checks the setup lesson introduced. Most out-of-bounds reads then stop the program with a report. A signed \`int\` overflow prints a "runtime error" line, but the program keeps running unless you also add \`-fno-sanitize-recover=undefined\`, so read the output, not only the last line.`,
    misconception: {
      claim: '`if (freq[key] > 0)` only reads the map, like `freq.get(key, 0) > 0` in Python.',
      correction: `\`operator[]\` inserts \`key\` with the value 0 when it is missing, then reads that 0. The answer is right, but the map grows by one entry per missing key. Inside a loop over the same map, that growth can invalidate the loop's iterators, which is undefined behavior. When a map stores indexes, a stored index of 0 also looks like "missing". Check with \`count\` or \`find\`, and keep \`freq[key]++\` for counting.`,
    },
    recap: [
      'Map each Python container to its C++ twin, and check for a key with `count` or `find`, never with `operator[]`.',
      'Store sizes in a signed `int n = v.size();` and use `long long` for sums and products that can pass about 2.1 billion.',
      'Write `auto&` or `const auto&` in range-for loops and pass vectors as `const vector<int>&`, so nothing is copied by accident.',
      'A `sort` comparator returns true when `a` must come before `b`, and false for equal elements.',
    ],
    checks: [
      {
        kind: 'quick',
        question: `What does this print on a 64-bit machine, and why?

\`\`\`cpp
vector<int> v;
cout << v.size() - 1;
\`\`\``,
        answer: `It prints 18446744073709551615. \`v.size()\` returns \`size_t\`, an unsigned 64-bit type that cannot hold -1, so 0 - 1 wraps around to its largest value. The nearest wrong answer is -1, which is what Python's \`len(v) - 1\` gives, and what C++ gives after \`int n = v.size();\` and \`n - 1\`.`,
      },
      {
        kind: 'scenario',
        question: 'You sum 100,000 values, each up to 1,000,000, with `int total = 0; for (int x : nums) total += x;`. Some tests print negative totals. What happened, and what is the smallest correct fix?',
        answer: 'The total can reach 100 billion, far above the `int` limit of about 2.1 billion, so it overflows, and in practice the value wraps to a negative number. Declare `long long total = 0;`. Each `x` is converted to `long long` before the addition, so `x` can stay an `int`. The nearest wrong fix is `unsigned int total`. Its limit, about 4.3 billion, is still too small, and it wraps silently instead of going negative.',
      },
      {
        kind: 'transfer',
        question: 'In Python you would write `sorted(people, key=lambda p: (-p.age, p.name))`. Write the C++ call that sorts a `vector<Person> people` the same way, where `Person` has `int age` and `string name`.',
        answer: `\`\`\`cpp
sort(people.begin(), people.end(), [](const Person& a, const Person& b) {
    if (a.age != b.age) return a.age > b.age;  // older first, like -p.age
    return a.name < b.name;                    // ties: name from A to Z
});
\`\`\`
A comparator compares two items directly, so "descending age" becomes \`a.age > b.age\` instead of a negated key. The nearest wrong version is \`return a.age >= b.age;\`. For two people of the same age it returns true in both orders, which is undefined behavior, and it ignores the name.`,
      },
    ],
    sources: [
      { title: 'cppreference: std::unordered_map::operator[]', url: 'https://en.cppreference.com/w/cpp/container/unordered_map/operator_at' },
      { title: 'cppreference: std::sort', url: 'https://en.cppreference.com/w/cpp/algorithm/sort' },
      { title: 'cppreference: std::vector', url: 'https://en.cppreference.com/w/cpp/container/vector' },
    ],
  },
  'coding-hashing': {
    minutes: 60,
    problem: 'You get 100,000 numbers and a target, and you must find two numbers that add up to the target. Checking every pair means about 5 billion comparisons. If you remember each number you have already passed, every new number needs one lookup instead of a scan. Many array and string questions get fast in this same way.',
    sections: [
      {
        title: 'When to recognize the pattern',
        body: `**Signals in the problem statement:**

- "find two items that add up to, match or complete each other"
- "count", "frequency", "most common", "appears more than once"
- "anagram", "same characters", "group the items that share a property"
- the obvious solution has two nested loops, and n can reach 10,000 or more

Using the Big-O notation from the basics lesson, two nested loops over n items take about n² steps, O(n²), and one pass with constant work per item is O(n). For n = 100,000 that is 10 billion steps against 100,000. **Space complexity** is the same idea for extra memory. Hashing usually spends O(n) memory to buy the faster time.`,
      },
      {
        title: 'How a hash map works and what it costs',
        body: `A **hash map** (\`unordered_map\` in C++, \`dict\` in Python) keeps key-value pairs in an array of buckets. A **hash function** turns a key into a number, and that number picks the bucket. A lookup hashes the key again and searches only that bucket, so its cost does not depend on how many keys are stored.

Two different keys can land in the same bucket. That is a **hash collision**, and the map then compares the keys in that bucket one by one. With a good hash function buckets stay short, so insert and lookup take O(1) time on average. If many keys collide, one lookup can take O(n).

When the map gets too full, it moves every key into a bigger bucket array, which costs O(n) once. This is rare enough that n inserts still cost O(n) in total, or O(1) each when spread out. That is called **amortized** O(1). Hashing a string of length k also costs O(k).

An **invariant** is a statement your loop keeps true at the start of every iteration. Here it is "the map holds every element before index i". While that holds, one lookup answers "have I already seen the partner of \`nums[i]\`?"`,
      },
      {
        title: 'Two templates',
        body: `\`\`\`cpp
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
        if (seen.count(target - nums[i])) return true;  // 1. look up the partner
        seen.insert(nums[i]);                            // 2. then record nums[i]
    }
    return false;
}
\`\`\`

For lowercase English letters, an \`int count[26] = {};\` array indexed by \`c - 'a'\` does the job of a map with less overhead.`,
      },
      {
        title: 'Practice the other four by hand',
        body: `Work through the Two Sum example below first. Then solve each of these on paper or in a plain editor; the notes give the approach and the key idea only.

1. **Valid Anagram.** Same letters, same counts. If the lengths differ, return false. Otherwise add 1 to \`count[c - 'a']\` for each letter of \`s\`, subtract 1 for each letter of \`t\`, and check that all 26 counts are zero. O(n) time, O(1) extra space because the array always has 26 slots.
2. **Group Anagrams.** Anagrams share a sorted form, so "eat", "tea" and "ate" all become "aet". Use it as the key of an \`unordered_map<string, vector<string>>\`. For n words of length up to k, this is O(n · k log k).
3. **Top K Frequent Elements.** Count first. A value appears at most n times, so put each value into \`buckets[itsCount]\` of a \`vector<vector<int>> buckets(n + 1)\`, then walk down from the highest count until you have k values. That is O(n). Sorting the (value, count) pairs, O(n log n), is a fine first answer to state.
4. **Product of Array Except Self.** No division allowed. \`answer[i]\` is (product of everything left of i) × (product of everything right of i). Fill \`answer\` with left products from the left, then multiply in a running right product from the right. For [1, 2, 3, 4]: left [1, 1, 2, 6], right [24, 12, 4, 1], answer [24, 12, 8, 6]. O(n) time, O(1) extra space besides the output. Running products do the remembering here.`,
      },
    ],
    example: {
      title: 'Worked problem: Two Sum',
      steps: [
        '**Understand the problem.** Given `nums` and `target`, return the indexes of two different elements that add up to `target`; exactly one answer exists. `nums = [2, 7, 11, 15]`, `target = 9` gives `[0, 1]`. Ask: can values be negative (yes)? Can a value repeat (yes)? May I use one element twice (no)?',
        '**Brute force first.** Try every pair `i < j`. Two nested loops give O(n²) time and O(1) extra space. With n = 100,000 that is about 5 billion pairs, too slow.',
        `**Use the lookup-before-insert template.** The partner of \`nums[i]\` is \`target - nums[i]\`. Map each value to its index, and look up the partner before storing the current value.
\`\`\`cpp
vector<int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int, int> indexOf;               // value -> index where it appeared
    for (int i = 0; i < (int)nums.size(); i++) {
        int need = target - nums[i];
        auto it = indexOf.find(need);
        if (it != indexOf.end()) return {it->second, i};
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

The close alternative stores first and looks up second. At i = 0 the map already holds 3 → 0, the lookup for 3 succeeds, and it returns [0, 0], one element used twice.`,
        `**Complexity and edge cases.** One pass with O(1) average work per element gives O(n) time, and the map needs O(n) extra space. \`[3, 3]\` with target 6 returns [0, 1]. Negative values need no special case. With LeetCode's limits (values and target between -10⁹ and 10⁹), \`target - nums[i]\` stays within 2 × 10⁹, which fits in an \`int\`.`,
      ],
      result: '`twoSum({3, 2, 4}, 6)` returns `[1, 2]` in one pass. It is correct because of the invariant. When index i is checked, the map holds only the elements before i, so a match is always a different, earlier element.',
    },
    agentMistake: `Solve Two Sum and the four practice problems yourself first. Then ask an agent: "Find bugs without rewriting my code", "Give me eight edge-case inputs with expected outputs", and "Explain one different approach and its cost". In an agent's version, look for this hidden bug:

\`\`\`cpp
if (indexOf[need]) return {indexOf[need], i};   // inserts need, and index 0 looks like "missing"
\`\`\`

For \`nums = [3, 4]\` and \`target = 7\`, the partner 3 sits at index 0, so the \`if\` sees 0 and the pair is never found. Also check for \`count[c - 'a']\` when the input may contain uppercase letters or spaces (the index leaves 0 to 25), and for \`find\` or \`erase\` on a vector inside the loop, which turns one pass into O(n²).`,
    verify: `Wrap each vector comparison in double parentheses. \`assert\` is a macro, and the comma inside \`vector<int>{0, 1}\` would otherwise split its argument.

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

Run it on https://godbolt.org with \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\` and execution turned on. Then add one test with 100,000 numbers and the pair at the end, to see that it finishes quickly.`,
    misconception: {
      claim: 'A hash map lookup always takes O(1) time, so any solution that uses one is O(n).',
      correction: 'O(1) is the average with a good hash function. Collisions can make one lookup O(n), and hashing a string key of length k costs O(k), so Group Anagrams with sorted keys costs O(n · k log k). In the interview, say "O(n) on average", and mention the worst case if asked.',
    },
    recap: [
      'A hash map turns "search everything I have seen" into one lookup that is O(1) on average, at the cost of O(n) memory.',
      'Look up the partner before inserting the current element, so the map only holds earlier elements.',
      'Use `operator[]` for counting, and `count` or `find` for checking.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'In `twoSum`, why does the code look up `need` before it stores `nums[i]`?',
        answer: 'So that an element never pairs with itself. With `[3, 2, 4]` and target 6, storing first puts 3 → 0 in the map, the lookup for 3 at i = 0 succeeds, and the result is [0, 0]. Looking up first keeps the invariant that the map holds only earlier elements. The nearest wrong idea is that the order only affects speed; both orders do the same work, and only one is correct.',
      },
      {
        kind: 'scenario',
        question: 'You must report whether any two of 100,000 words (up to 10 lowercase letters each) are anagrams of each other. A teammate proposes comparing every pair. What do you propose, and what does it cost?',
        answer: `Sort each word's letters to get a key ("tea" becomes "aet"), and keep an \`unordered_set<string>\` of keys. If a word's key is already in the set, return true; otherwise insert it. That is O(n · k log k) time, a few million steps here, and O(n · k) memory. Comparing every pair is about 5 billion comparisons, far too slow. A key built from the 26 letter counts also works, in O(n · k).`,
      },
      {
        kind: 'transfer',
        question: 'First Unique Character in a String: return the index of the first character that appears exactly once in a lowercase string, or -1. How do you solve it in O(n)?',
        answer: 'Two passes. First count each letter with `int count[26] = {};`. Then walk the string again from the left and return the first index whose letter has count 1, or -1. O(n) time, O(1) extra space. One pass is not enough, because when you first meet a letter you cannot know yet whether it repeats later. The nearest wrong approach compares each character with every other one, which is O(n²).',
      },
    ],
    sources: [
      { title: 'LeetCode 1: Two Sum', url: 'https://leetcode.com/problems/two-sum/' },
      { title: 'cppreference: std::unordered_map', url: 'https://en.cppreference.com/w/cpp/container/unordered_map' },
      { title: 'NeetCode practice list (Arrays and Hashing)', url: 'https://neetcode.io/practice' },
    ],
  },
  'coding-pointers': {
    minutes: 55,
    problem: 'To check whether "racecar" is a palindrome, you could build a reversed copy. To find the longest part of "pwwkew" with no repeated letter, you could test every substring. Both ideas waste work. Two indexes that each move in one direction can solve both problems in a single pass.',
    sections: [
      {
        title: 'Two pointers: signals and core idea',
        body: `**Signals:** the input is sorted; you compare items from both ends (palindromes, reversing in place); you look for a pair or triplet with a given sum; the problem says "in place" or "O(1) extra memory".

Put one index, \`left\`, at the start and another, \`right\`, at the end. Each step compares the two items and moves at least one index inward, so they meet after at most n steps. That is O(n) time, meaning proportional to the input size n, and O(1) extra space.

On "racecar", \`left = 0\` and \`right = 6\` both see 'r'. Then 1 and 5 both see 'a', and 2 and 4 both see 'c'. Both indexes then reach 3 and the loop stops, so the word is a palindrome. The **invariant**, a fact that is true at the start of every loop step, is "every pair outside \`[left, right]\` has already matched". One mismatch ends the check with false.

On a sorted array, two pointers find a pair with a given sum:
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
When the sum is too small, \`nums[left]\` plus even the largest remaining value is too small, so \`nums[left]\` cannot be in any answer and you can drop it. The \`(int)\` cast matters, because for an empty vector \`nums.size() - 1\` would wrap to a huge unsigned number.`,
      },
      {
        title: 'Sliding window: signals and template',
        body: `**Signals:** the "longest" or "shortest" **contiguous** part (neighboring elements with no gaps, such as a substring or subarray); "at most k distinct"; "without repeating"; "sum at least" or "at most". A subsequence may skip elements; a window may not.

A **window** is the range \`[left, right]\`. Each step moves \`right\` forward to add one element (expand). While the window breaks the rule, \`left\` moves forward to remove elements (shrink). After the shrink loop the window is valid again. That is the invariant, and the moment to record the answer.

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

There is a \`while\` inside the \`for\`, yet the function is O(n). \`right\` moves n times and \`left\` moves at most n times in total, because it never moves back, so the whole run takes at most 2n steps. Counting the total work over the whole run, instead of the worst single step, is called **amortized** analysis. The positive-numbers assumption matters, because shrinking must always move the window toward valid, and negative numbers break that.`,
      },
      {
        title: 'Practice the other two by hand',
        body: `Work through the worked example below first, then solve these two on paper or in a plain editor.

1. **Valid Palindrome.** Ignore case and every character that is not a letter or digit. Use left and right pointers without building a cleaned copy. Before each comparison, move \`left\` forward past characters where \`isalnum\` is false, and \`right\` backward the same way; both skip loops must also check \`left < right\`. Compare with \`tolower\`. Both functions are in \`<cctype>\`; pass them \`(unsigned char)s[i]\`, because a negative \`char\` is undefined behavior there. " " is a palindrome, "0P" is not. O(n) time, O(1) space.
2. **3Sum.** Return every unique triplet that sums to 0. Sort first, O(n log n). For each \`i\`, run the sorted pair search on \`[i + 1, n - 1]\` for \`-nums[i]\`, and keep going after a match. Skip \`i\` when \`i > 0\` and \`nums[i] == nums[i - 1]\`. After recording a triplet, move both pointers inward and skip \`left\` past values equal to the one just used. Total O(n²), down from O(n³). Test fewer than three numbers, and \`[0, 0, 0, 0]\`, which gives exactly one triplet.`,
      },
    ],
    example: {
      title: 'Worked problem: Longest Substring Without Repeating Characters',
      steps: [
        '**Understand the problem.** Return the length of the longest substring of `s` with no repeated character. A substring is contiguous. "abcabcbb" gives 3 ("abc"), "bbbbb" gives 1, and "pwwkew" gives 3 ("wke"). "pwke" skips a character, so it is a subsequence and does not count. Ask which characters can appear (letters, digits, symbols, spaces) and whether `s` can be empty (yes; answer 0).',
        '**Brute force first.** For each start `i`, extend `j` and add characters to a set until one repeats; keep the longest length. State it as O(n²) time. A run with no repeat is at most as long as the character set (about 95 printable characters), so the real cost here is nearer 95 × n, but each character is still read up to 95 times. The window reads each one at most twice.',
        `**Apply the sliding-window template.** The window's state is a count per character. The rule is "no character appears twice".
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
Only \`c\` needs checking. Before the expand step the window had no repeats, so only the new character can be repeated now.`,
        `**Dry run** on "pwwkew" (indexes 0 to 5):

| right | char | shrink steps | window [left, right] | best |
|---|---|---|---|---|
| 0 | p | none | [0, 0] "p" | 1 |
| 1 | w | none | [0, 1] "pw" | 2 |
| 2 | w | remove p, then w; left = 2 | [2, 2] "w" | 2 |
| 3 | k | none | [2, 3] "wk" | 2 |
| 4 | e | none | [2, 4] "wke" | 3 |
| 5 | w | remove w; left = 3 | [3, 5] "kew" | 3 |`,
        `**Complexity and edge cases.** Each character enters the window once and leaves at most once, so the time is O(n). The map holds one entry per distinct character, so the space is O(min(n, alphabet size)). "" returns 0, " " returns 1 (a space is a character), and "abba" returns 2. A faster variant stores each character's last index and jumps \`left\` to \`last + 1\`. It must write \`left = max(left, last + 1)\` so that \`left\` never moves backward.`,
      ],
      result: '`lengthOfLongestSubstring("pwwkew")` returns 3, first reached with the window "wke". It is correct because the shrink loop restores the rule after every expand step, so every window that updates `best` has no repeated character.',
    },
    agentMistake: `After solving all three by hand, ask an agent to review your code, to suggest edge cases (empty string, one character, all characters equal, "abba"), and to explain the last-index variant. In agent-written versions, look for:

\`\`\`cpp
for (int i = 0; i < nums.size() - 2; i++) { /* ... */ }  // 3Sum: with 0 or 1 numbers, size() - 2 wraps to a huge value
left = last[c] + 1;                                      // no max(): left can jump backward
\`\`\`

On "abba", the second 'a' finds \`last['a'] == 0\`, so \`left\` moves back from 2 to 1, the window "bba" is counted, and the answer becomes 3 instead of 2. Also look for a shrink step written as \`if\` instead of \`while\`, which removes only one character.`,
    verify: `\`\`\`cpp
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

Run it on https://godbolt.org with \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\`. For 3Sum, add a test with fewer than three numbers; if your loop bound underflows, the address sanitizer reports the out-of-bounds read.`,
    misconception: {
      claim: 'A `while` loop inside a `for` loop always means O(n²) time.',
      correction: 'Count how far each pointer moves in total. In a sliding window, `right` moves n times and `left` at most n times over the whole run, because it never goes back. That is at most 2n steps, so the time is O(n). Nested loops cost O(n²) when the inner loop starts again from the beginning each time, as in the brute force.',
    },
    recap: [
      'Two pointers from both ends work when each comparison tells you which end can be dropped, as in palindromes and sorted pair sums.',
      'A sliding window expands `right` every step and shrinks `left` while the rule is broken; record the answer once the window is valid again.',
      'A window runs in O(n) because each pointer only moves forward, an amortized argument about the total work.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'In `lengthOfLongestSubstring`, why is it enough to check `count[c] > 1` after adding `c`, instead of checking every character in the window?',
        answer: 'Before `c` was added the window had no repeats; the previous shrink loop restored that invariant. Adding one character can only repeat that character, so `count[c]` is the only count that can reach 2. Checking the whole map every step would still be correct, but it wastes up to O(alphabet size) work per step. The nearest wrong idea is that shrinking could create a repeat elsewhere; shrinking only lowers counts.',
      },
      {
        kind: 'scenario',
        question: 'A sorted array holds 1,000,000 integers. You must say whether two of them sum to a target, using O(1) extra memory. A hash set solves it in O(n) time. Is it acceptable, and what do you use?',
        answer: 'No. A hash set needs O(n) extra memory, which breaks the requirement. Use two pointers from both ends: move `left` right when the sum is too small, and `right` left when it is too large. That is O(n) time and O(1) memory, and it relies on the sorted order. Moving `left` is safe because `nums[left]` plus the largest remaining value is still too small, so `nums[left]` cannot be in any answer.',
      },
      {
        kind: 'transfer',
        question: 'Minimum Size Subarray Sum: given positive integers and a target, return the length of the shortest contiguous subarray whose sum is at least the target, or 0. How do you change the window template?',
        answer: 'Expand `right` and add to the sum as before. Then shrink while the window is valid (`sum >= target`), and record the length inside the shrink loop, before removing `nums[left]`, because every valid window is a candidate for the minimum. Start `best` above any possible length and return 0 if it never changed. Still O(n). The nearest wrong version records after the shrink loop, as in the "longest" template; by then the window has just become invalid, so you would record sums below the target.',
      },
    ],
    sources: [
      { title: 'LeetCode 3: Longest Substring Without Repeating Characters', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/' },
      { title: 'LeetCode 125: Valid Palindrome', url: 'https://leetcode.com/problems/valid-palindrome/' },
      { title: 'LeetCode 15: 3Sum', url: 'https://leetcode.com/problems/3sum/' },
    ],
  },
  'coding-stack': {
    minutes: 45,
    problem: 'A config file contains nested brackets such as `{[()]}`. To check it, you need to know which bracket was opened most recently and is still waiting for its partner. Counting brackets is not enough, because `([)]` has two of each kind and is still wrong. A stack answers "what is the latest unmatched item?" in O(1) time, which means constant time, whatever the input size.',
    sections: [
      {
        title: 'Stacks, queues and their C++ API',
        body: `A **stack** is last in, first out (LIFO). You see and remove only the item added most recently, like the top plate of a pile. A **queue** is first in, first out (FIFO). Items leave in arrival order, like people in a line.

| Operation | \`stack<int> st\` | \`queue<int> q\` | Python |
|---|---|---|---|
| add | \`st.push(x)\` | \`q.push(x)\` | \`lst.append(x)\` / \`dq.append(x)\` |
| look | \`st.top()\` | \`q.front()\` | \`lst[-1]\` / \`dq[0]\` |
| remove | \`st.pop()\` | \`q.pop()\` | \`lst.pop()\` / \`dq.popleft()\` |
| check | \`st.empty()\`, \`st.size()\` | \`q.empty()\`, \`q.size()\` | \`not lst\`, \`len(lst)\` |

In the Python column, \`lst\` is a list and \`dq\` is a \`collections.deque\`.

All of these are O(1). In C++, \`pop()\` returns nothing, so read \`top()\` or \`front()\` first. Calling \`top()\`, \`front()\` or \`pop()\` on an empty container is **undefined behavior**, which means the standard sets no rule for what happens. The program may crash or return garbage with no error message. Check \`empty()\` first. A \`vector\` also works as a stack (\`push_back\`, \`back\`, \`pop_back\`) when you need to loop over it.

**Stack signals:** matching or nesting (brackets, HTML tags), "most recent", undo, evaluating expressions, "next greater" or "next warmer". **Queue signals:** handle items in arrival order, and level-by-level search (see the trees lesson).`,
      },
      {
        title: 'The monotonic stack template',
        body: `A **monotonic stack** keeps its items in sorted order. Below, the values never increase from bottom to top. Before pushing a new item, you pop every smaller item, and each popped item has just met its "next greater element", the first bigger value to its right.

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

The stack stores indexes instead of values, because you need positions to fill \`answer\` and to compute distances. The nested \`while\` is still O(n) in total, by the same amortized count as the sliding window. Each index is pushed once and popped at most once, so the whole run takes at most 2n steps.`,
      },
      {
        title: 'Practice the other two by hand',
        body: `Work through the worked example below first, then solve these two on paper or in a plain editor.

1. **Min Stack.** Support \`push\`, \`pop\`, \`top\` and \`getMin\`, all O(1). One variable for the current minimum fails, because after you pop the minimum you no longer know the previous one. Store a pair on each level instead, the value and the minimum of everything at or below it. \`getMin\` reads the top pair, and \`pop\` restores the previous minimum automatically. A class with a \`vector<pair<int, int>>\` member works well. With two stacks instead, push onto the min stack when the value is less than *or equal to* the current minimum, so a repeated minimum survives a pop.
2. **Daily Temperatures.** For each day, how many days until a warmer one (0 if never)? Take the template, make 0 the default, and store the distance \`i - st.top()\` instead of the index. Dry run \`[73, 74, 75, 71, 69, 72, 76, 73]\` by hand; you should get \`[1, 1, 4, 2, 1, 1, 0, 0]\`. Explain why index 2 (75) waits on the stack until index 6. O(n) time and space.`,
      },
    ],
    example: {
      title: 'Worked problem: Valid Parentheses',
      steps: [
        '**Understand the problem.** The string contains only `( ) [ ] { }`. It is valid when every opening bracket is closed by the same type, in the correct order. `"()[]{}"` and `"{[()]}"` are valid; `"(]"`, `"([)]"` and `"(("` are not. Ask whether it can be empty (treat it as valid) and whether other characters can appear (on LeetCode, no).',
        '**Brute force first.** Delete any adjacent "()", "[]" or "{}", and repeat until nothing changes; the string is valid if it ends empty. Each pass is O(n) and you may need about n/2 passes, so this is O(n²).',
        `**Use a stack of open brackets.** An opening bracket waits on the stack. A closing bracket must match the most recent waiting one, the top.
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
        `**Dry run** on \`"([)]"\` and \`"{[()]}"\`:

| input | characters | stack afterwards (bottom → top) | what happens |
|---|---|---|---|
| \`([)]\` | \`(\` | \`(\` | push |
| | \`[\` | \`( [\` | push |
| | \`)\` | \`(\` | pop \`[\`, which does not match \`)\`; return false |
| \`{[()]}\` | \`{\` \`[\` \`(\` | \`{ [ (\` | three pushes |
| | \`)\` \`]\` \`}\` | empty | each closer pops its own partner |
| | end of string | empty | return true |`,
        '**Complexity and edge cases.** Each character is pushed or popped once, so the time is O(n), and a string of only openers needs O(n) space. `"]"` hits the `empty()` check, `"(("` ends with a non-empty stack, and an odd length can never be valid, so you may return false early.',
      ],
      result: '`isValid("([)]")` returns false at the third character, and `isValid("{[()]}")` returns true. The top of the stack is always the most recent unmatched opener, which is exactly the bracket the next closer must match.',
    },
    agentMistake: `Solve all three by hand first. Then ask an agent to review your code, to list untested edge cases, and to explain the two-stack Min Stack. Look for these traps, which pass the examples in the problem statement:

\`\`\`cpp
char open = st.top();                                  // no empty() check: "]" calls top() on an empty stack
if (mins.empty() || val < mins.top()) mins.push(val);  // Min Stack with two stacks: should be <=
\`\`\`

With \`<\`, the sequence push 0, push 1, push 0, pop empties the min stack while a 0 is still stored, so the next \`getMin()\` reads an empty stack. Also look for Daily Temperatures written as nested loops that scan forward from each day. It passes small tests, but it is O(n²) and times out at 100,000 days.`,
    verify: `\`\`\`cpp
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

Run it on https://godbolt.org with \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\`. With GCC you can also add \`-D_GLIBCXX_ASSERTIONS\`, which makes the standard library stop with a message when you call \`top()\` or \`back()\` on an empty container.`,
    misconception: {
      claim: 'If a string has as many opening as closing brackets of each type, it is valid.',
      correction: 'Counts ignore order. `"([)]"` has one bracket of each kind and is invalid, because `)` arrives while `[` is the most recently opened bracket. `")("` has equal counts and closes before it opens. A stack checks order, because its top is the bracket that is open right now.',
    },
    recap: [
      'Use a stack when the most recent unmatched item decides what happens next, and a queue when items must be handled in arrival order.',
      'In C++, `pop()` returns nothing and `top()` on an empty stack is undefined behavior, so check `empty()` first.',
      'A monotonic stack finds the next greater element for every index in O(n), because each index is pushed and popped at most once.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'In `isValid`, what happens on the input `"]"` if you delete `if (st.empty()) return false;`?',
        answer: `The first character is a closer, so the code calls \`st.top()\` on an empty stack. That is undefined behavior. Nothing is thrown, and the program may crash or read a garbage character and return anything. With the check, the function returns false at once, which is correct because nothing was open. The nearest wrong belief is that \`top()\` throws an exception, like Python's \`IndexError\` from \`[].pop()\`. It does not.`,
      },
      {
        kind: 'scenario',
        question: 'For Min Stack, a teammate suggests one integer `currentMin` next to a normal stack, updated on each push. Does `getMin` stay correct after pops? What do you suggest?',
        answer: 'It breaks after the minimum is popped. Push 5, push 2, pop: `currentMin` is still 2, but 2 is gone, and finding the new minimum needs an O(n) scan. Store the minimum per level instead, as (value, minimum at or below) pairs or in a second stack. A pop then removes the old minimum together with its value, and the new top already holds the right minimum. Every operation stays O(1).',
      },
      {
        kind: 'transfer',
        question: 'Remove All Adjacent Duplicates in String: repeatedly remove two equal neighboring letters, so "abbaca" becomes "ca". How do you solve it in one pass?',
        answer: `Use a string as a stack (\`push_back\`, \`back\`, \`pop_back\`). For each character, pop if the stack's last character equals it; otherwise push it. On "abbaca": "a", "ab", "a", "", "c", "ca". The stack's contents are the answer, in O(n) time. As in Valid Parentheses, the latest unmatched character decides what happens next. The nearest wrong approach scans the string and calls \`erase\` on each pair, which is O(n) per removal and O(n²) overall.`,
      },
    ],
    sources: [
      { title: 'LeetCode 20: Valid Parentheses', url: 'https://leetcode.com/problems/valid-parentheses/' },
      { title: 'LeetCode 739: Daily Temperatures', url: 'https://leetcode.com/problems/daily-temperatures/' },
      { title: 'cppreference: std::stack', url: 'https://en.cppreference.com/w/cpp/container/stack' },
    ],
  },
  'coding-lists': {
    minutes: 50,
    problem: 'Python and Dart hide memory addresses from you. A linked list question brings them back. Each node stores a value and the address of the next node, and you must rewire those addresses without losing the rest of the list. One assignment in the wrong order makes half the list unreachable, and nothing warns you.',
    sections: [
      {
        title: 'Nodes and pointers in C++',
        body: `A **pointer** is a variable that stores the memory address of an object. \`ListNode* p\` means "p holds the address of a \`ListNode\`". \`p->val\` reads the \`val\` field of the node \`p\` points to. \`nullptr\` means "points to nothing", like \`None\`. \`new ListNode(5)\` creates a node on the **heap**, memory that stays alive until you free it, and returns its address.

\`\`\`cpp
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}           // new ListNode(5)
    ListNode(int x, ListNode* n) : val(x), next(n) {}    // new ListNode(5, rest)
};
\`\`\`

The part after the colon in each constructor is an initializer list, which sets the fields before the constructor body runs.

In production C++, every \`new\` needs a matching \`delete\`, or the program has a **memory leak**, memory that is never given back. Interview and LeetCode code usually creates nodes with \`new\` and never deletes them, to keep the code short, and interviewers accept that. Say it once: "I'm not freeing the nodes here; in production I'd use \`delete\` or \`unique_ptr\`."

Two helpers make testing easy. \`build\` uses a **dummy head**, a fake node placed before the real first node, so adding the first real node needs no special case.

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
        title: 'Signals and the three moves',
        body: `**Signals:** the input is a \`ListNode* head\`; the problem says "in place" or "O(1) extra memory" (a fixed number of variables, however long the list); it asks you to reverse, merge, split, find the middle or the k-th node from the end, or detect a cycle.

1. **Save before you overwrite.** Before you change \`curr->next\`, store the old value, or the rest of the list is lost.
2. **Dummy head.** When the head itself may change, as in merging or deleting the first node, start from a dummy node and return \`dummy.next\`.
3. **Fast and slow pointers.** Move \`slow\` one node per step and \`fast\` two. When \`fast\` reaches the end, \`slow\` is in the middle. If the list has a cycle, \`fast\` eventually lands on \`slow\`.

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

\`&&\` stops at the first false part, so \`fast->next\` is only read when \`fast\` is not null. With the two checks swapped, an even-length list makes \`fast\` null and the next check reads \`fast->next\` through a null pointer. That is undefined behavior, and in practice usually a crash.`,
      },
      {
        title: 'Practice the other two by hand',
        body: `Work through the worked example below first, then solve these two on paper or in a plain editor.

1. **Merge Two Sorted Lists.** Use a dummy head and a \`tail\` pointer. While both lists have nodes, attach the smaller front node to \`tail->next\`, advance that list, and advance \`tail\`. When one list runs out, attach the rest of the other in one step, since it is already sorted. Return \`dummy.next\`. O(n + m) time and O(1) extra space, because you reuse the nodes. Test one or both lists empty.
2. **Linked List Cycle.** Return true if following \`next\` ever reaches a node twice. Use the loop from \`middle\`, and after each move return true if \`slow == fast\`; if \`fast\` reaches null, there is no cycle. Inside a cycle they must meet, because the gap between them shrinks by exactly one node per step. Compare pointers, because different nodes can hold equal values. An \`unordered_set<ListNode*>\` of visited nodes also works, with O(n) extra space.`,
      },
    ],
    example: {
      title: 'Worked problem: Reverse Linked List',
      steps: [
        '**Understand the problem.** Reverse a singly linked list and return the new head: `1 → 2 → 3 → null` becomes `3 → 2 → 1 → null`. Ask whether the list can be empty (yes, LeetCode allows 0 to 5,000 nodes) and whether to reverse in place (usually yes).',
        '**Brute force first.** Copy the values into a `vector`, then walk the list again and write them back in reverse order. O(n) time and O(n) extra space. The interviewer will usually ask for O(1) extra space next.',
        `**Rewire in place.** \`prev\` is the head of the part already reversed, and \`curr\` is the first node not yet reversed. The **invariant**, a fact true at the start of every loop step, is that these two parts together hold every node.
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

The close alternative swaps steps 1 and 2. \`curr->next = prev\` runs first, so node 1 points to null and the saved \`next\` is null too. The loop ends after one node and returns \`1 → null\`; nodes 2 and 3 are lost.`,
        '**Complexity and edge cases.** One pass with constant work per node gives O(n) time and O(1) extra space. An empty list returns `nullptr`, and a single node returns itself. A recursive version uses O(n) memory on the **call stack**, where each unfinished function call waits for the call it made, so a very long list can overflow it.',
      ],
      result: '`reverseList` turns `1 → 2 → 3` into `3 → 2 → 1 → null` with three pointer variables. Each loop step moves one node from the front of the unreversed part to the front of the reversed part, and saving `next` first means no node ever becomes unreachable.',
    },
    agentMistake: `Solve all three by hand first, on paper, with boxes for nodes and arrows for pointers. Then ask an agent to review your code and to write tests for an empty list, one node, two nodes, a cycle that starts at the head, and a cycle at the last node. In agent-written list code, look for:

\`\`\`cpp
while (fast->next != nullptr) { /* ... */ }   // even-length list: fast becomes null, then null->next
return &dummy;                                // the address of a local variable that is gone after return
delete curr; curr = curr->next;               // reads a node after freeing it (use-after-free)
\`\`\`

An agent asked to "fix the memory leaks" may add \`delete\` in the wrong place and turn a harmless leak into a use-after-free, which may crash or silently corrupt data. In an interview, leaking nodes is fine if you say so.`,
    verify: `\`\`\`cpp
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

Use the cycle list \`c\` to test your own \`hasCycle\`. Run the file on https://godbolt.org with \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\`. The address sanitizer catches use-after-free. Where leak detection is on (it is in WSL), LeakSanitizer then reports the nodes that were never deleted, and the exit code becomes non-zero. In interview-style code that report is expected; your tests passed if "all tests passed" appears above it.`,
    misconception: {
      claim: 'Inside a cycle, the fast pointer can jump over the slow pointer, so the two might never meet.',
      correction: 'Once both are inside the cycle, each step moves `fast` two nodes and `slow` one. The distance `fast` still has to cover to reach `slow` therefore shrinks by exactly one per step, for example 3, 2, 1, 0. It cannot skip 0, because it only ever shrinks by one. They meet before `slow` completes one lap, so the time stays O(n).',
    },
    recap: [
      'Save `curr->next` before you overwrite it; that one rule prevents most lost-list bugs.',
      'Use a dummy head when the first node may change, and return `dummy.next`.',
      'Fast and slow pointers find the middle and detect cycles in O(n) time with O(1) extra space.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'In `reverseList`, what is returned for `1 → 2 → 3` if `curr->next = prev;` runs before `ListNode* next = curr->next;`?',
        answer: `\`1 → null\`. After \`curr->next = prev\`, node 1's \`next\` is already null, so the saved \`next\` is null, \`curr\` becomes null, and the loop ends after one node. Nodes 2 and 3 are unreachable. The nearest wrong guess is "it still reverses the list but returns the wrong head"; in fact only one node is processed.`,
      },
      {
        kind: 'scenario',
        question: 'You must remove every node with value 7 from `7 → 7 → 1 → 7`. Your first attempt treats the head separately and fails when the list starts with two 7s. How do you write it without special cases?',
        answer: 'Create a dummy node whose `next` is the head, and walk with `prev` starting at the dummy. While `prev->next` is not null: if `prev->next->val == 7`, unlink it with `prev->next = prev->next->next` and keep `prev` where it is; otherwise move `prev` forward. Return `dummy.next`, here the node 1. Keeping `prev` in place after an unlink handles two 7s in a row; moving it would skip the second 7. With the dummy, the real head is removed by the same code as every other node.',
      },
      {
        kind: 'transfer',
        question: 'Check whether a linked list is a palindrome (`1 → 2 → 2 → 1` is one) with O(1) extra space. Which moves from this lesson do you combine?',
        answer: 'Find the middle with fast and slow pointers, reverse the second half with the `reverseList` loop, then walk from the head and from the start of the reversed half, comparing values until the reversed half ends. O(n) time, O(1) extra space. Copying the values into a `vector` and using two pointers from both ends is simpler and correct, but it uses O(n) extra space, so it breaks the requirement. If the caller needs the list unchanged, reverse the second half back afterwards.',
      },
    ],
    sources: [
      { title: 'LeetCode 206: Reverse Linked List', url: 'https://leetcode.com/problems/reverse-linked-list/' },
      { title: 'LeetCode 141: Linked List Cycle', url: 'https://leetcode.com/problems/linked-list-cycle/' },
      { title: 'LeetCode 21: Merge Two Sorted Lists', url: 'https://leetcode.com/problems/merge-two-sorted-lists/' },
    ],
  },
  'coding-trees': {
    minutes: 60,
    problem: 'A folder structure, an org chart and an HTML page are all trees. Interview questions ask "how deep is this tree?" or "list the values level by level". Two ways of walking cover almost all of them. You can go wide first with a queue, or go deep first with recursion. The same two walks also explore a grid, for example to count the islands on a map.',
    sections: [
      {
        title: 'Tree words and the TreeNode struct',
        body: `A **tree** is a set of nodes where every node has exactly one parent, except the top node, the **root**. In a **binary tree** each node has at most two children, \`left\` and \`right\`. A node with no children is a **leaf**. The **depth** of a tree is the number of nodes on the longest path from the root down to a leaf. In C++, \`left\` and \`right\` are pointers, variables that hold a node's memory address as in the linked list lesson, and \`nullptr\` means there is no child.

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

\`\`\`text
    3
   / \\
  9   20
     /  \\
    15   7
\`\`\`

This tree has depth 3. As with linked lists, interview code never deletes these nodes.`,
      },
      {
        title: 'DFS: depth-first search with recursion',
        body: `**Depth-first search (DFS)** follows one branch all the way down before it comes back to try the next. A **recursive** function, one that calls itself on a smaller input, is the natural way to write it. A **base case** stops the recursion; for trees it is the empty subtree, \`nullptr\`.

\`\`\`cpp
int countNodes(TreeNode* node) {
    if (node == nullptr) return 0;          // base case: empty tree
    int left = countNodes(node->left);      // solve the left subtree
    int right = countNodes(node->right);    // solve the right subtree
    return left + right + 1;                // combine: both subtrees plus this node
}
\`\`\`

Most tree questions keep this shape and change only the combine line. Each unfinished call waits in memory on the **recursion stack** (the call stack) until its children return. That costs O(h) memory, where h is the tree's **height**, the same count as its depth above. h is about log n for a balanced tree and n for a tree shaped like a line. A very deep tree can overflow the call stack; DFS with an explicit \`stack<TreeNode*>\` avoids that by keeping waiting nodes in heap memory.`,
      },
      {
        title: 'BFS: breadth-first search with a queue',
        body: `**Breadth-first search (BFS)** visits every node at distance 1 from the start, then every node at distance 2, and so on. A queue gives this order, because nodes leave in the order they were added. To handle one level at a time, save the queue size when a level starts and pop exactly that many nodes.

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

**Signals:** "level by level", "minimum number of steps", "nearest" or "shortest path" in an unweighted grid point to BFS. "Depth", "root-to-leaf path", "subtree" and "all paths" usually point to DFS. Both visit each node once: O(n) time.

A **grid** is also a graph. Each cell is a node, and its neighbors are the cells up, down, left and right. Mark cells as visited, or the walk goes back and forth forever.`,
      },
      {
        title: 'Practice the other two by hand',
        body: `Work through the worked example below first, then solve these two on paper or in a plain editor.

1. **Maximum Depth of Binary Tree.** The depth is 1 plus the larger depth of the two subtrees, and an empty tree has depth 0. Write it with the DFS shape by changing the combine line. \`countLevels\` already answers the same question with BFS; for the example tree, both give 3.
2. **Binary Tree Level Order Traversal.** Return \`[[3], [9, 20], [15, 7]]\` for the example tree. Start from \`countLevels\`. Create an empty \`vector<int> level\` before the inner loop, push \`node->val\` at the "visit" comment, and push \`level\` into the result after the inner loop. An empty tree returns an empty result, never \`[[]]\`.`,
      },
    ],
    example: {
      title: 'Worked problem: Number of Islands',
      steps: [
        `**Understand the problem.** The grid holds \`'1'\` for land and \`'0'\` for water. An island is a group of land cells connected up, down, left or right; diagonal cells are not connected. Count the islands. On LeetCode the grid is a \`vector<vector<char>>\` of up to 300 × 300 cells. Ask whether you may modify the grid; if not, keep a separate \`visited\` array.`,
        '**Brute force first.** For every land cell, search its whole island, and count the cell only if it is the first of its island in reading order. Each search can cover the grid, so with N = rows × cols cells this is O(N²). The waste is that each island is searched once per cell it contains.',
        `**DFS that sinks each island.** Scan the grid. When you find land, count one island and turn every cell of it into water, so it is never counted again.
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
The cell is marked before the four recursive calls. Marked after them, two neighboring cells would keep calling each other until the call stack overflowed, which usually crashes the program.`,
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

Cell (2, 2) touches (1, 1) only diagonally, so it is a separate island.`,
        '**Complexity and edge cases.** Each cell is sunk at most once and checked at most five times (by the scan and from each neighbor), so the time is O(rows × cols). The extra space is the recursion stack, up to rows × cols calls when the grid is all land. For 300 × 300 that is 90,000 nested calls and several megabytes of stack. That fits in the 8 MB stack a Linux program usually gets (an ASan build in WSL passed this case), and it overflows the 1 MB default stack of a Windows program. BFS with a `queue<pair<int, int>>` avoids deep recursion; mark a cell when you push it, or the same cell enters the queue many times. All water gives 0, all land gives 1, and a single row or column needs no special code.',
      ],
      result: `\`numIslands\` returns 2 for the grid above. Each \`'1'\` the scan finds starts a new island, because sinking has already removed every land cell reachable from earlier islands. That invariant makes one count per DFS correct.`,
    },
    agentMistake: `Solve all three by hand first. Then ask an agent to review your code, to build test trees (empty, one node, line-shaped, full), and to rewrite your island DFS as BFS so you can compare them. In agent-written traversals, look for:

\`\`\`cpp
for (int i = 0; i < q.size(); i++) { /* ... */ }  // q.size() changes while you pop and push: levels mix
int cols = grid[0].size();                        // before checking grid.empty(): reads a row that does not exist
q.push({nr, nc});                                 // in a BFS that marks cells only when popped: duplicates
\`\`\`

Also question recursion on inputs that can be deep, such as a line-shaped tree of 100,000 nodes. Small tests never show a stack overflow.`,
    verify: `\`\`\`cpp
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

Add \`maxDepth\` and \`levelOrder\` asserts the same way. Built with \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\` on https://godbolt.org or in WSL, this passes. Where leak detection is on (it is in WSL), a LeakSanitizer report for the tree nodes follows, which is expected. Built on Windows with the default 1 MB stack, the \`g3\` test usually crashes with a stack overflow, which shows why the BFS version is worth knowing.`,
    misconception: {
      claim: 'Recursive DFS uses no extra memory, because you never create a stack or a queue yourself.',
      correction: 'Every recursive call that has not returned keeps a frame on the call stack. For a tree that is O(h) memory, where h is the height; for a line-shaped tree or an all-land grid it grows to O(n). The memory is real, only hidden from your code. State it with the complexity, for example "O(n) time, and O(h) space for the recursion stack".',
    },
    recap: [
      'DFS goes deep with recursion: handle `nullptr` as the base case, solve the subtrees, then combine.',
      'BFS goes level by level with a queue; save `q.size()` before the inner loop to keep the levels apart.',
      'A grid is a graph of cells. Mark a cell visited before exploring its neighbors, and count the recursion stack in the space cost.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'In `countLevels`, why save `int size = q.size();` before the inner loop instead of writing `for (int i = 0; i < q.size(); i++)`?',
        answer: 'The inner loop pops nodes of the current level and pushes their children, so `q.size()` keeps changing. A loop that rereads it stops at the wrong place and mixes two levels. A level-order version written that way returns `[[3, 9], [20, 15], [7]]` for the example tree. Saving the size first fixes how many nodes belong to the current level. The nearest wrong idea is that it is only a speed optimization; it changes the result.',
      },
      {
        kind: 'scenario',
        question: 'The interviewer gives you a 1000 × 1000 grid that is all land. Your recursive `sink` crashes, although every small test passed. Why, and what do you change?',
        answer: 'The recursion can go about a million calls deep, one frame per land cell on the current path, and that overflows the call stack. Switch to BFS with a `queue<pair<int, int>>`, or DFS with an explicit `stack`; both keep waiting cells in heap memory, which is far larger. Mark each cell as water when you push it, so it never enters twice. Time stays O(rows × cols). The nearest wrong fix is changing `int` to `long long`, which does nothing for recursion depth.',
      },
      {
        kind: 'transfer',
        question: 'Minimum Depth of Binary Tree asks for the number of nodes on the shortest root-to-leaf path. Which traversal fits, and what is the trap if you copy your maximum depth code and swap `max` for `min`?',
        answer: 'BFS fits well. Go level by level and return the level number as soon as you pop a leaf, a node with no children, so deeper levels are never visited. The trap with `1 + min(left, right)` appears when the root has only a left child. The empty right side returns 0, so the answer becomes 1, yet the root is not a leaf and the correct answer is 2. A DFS version must ignore a missing child and use only the side that exists.',
      },
    ],
    sources: [
      { title: 'LeetCode 200: Number of Islands', url: 'https://leetcode.com/problems/number-of-islands/' },
      { title: 'LeetCode 102: Binary Tree Level Order Traversal', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/' },
      { title: 'cppreference: std::queue', url: 'https://en.cppreference.com/w/cpp/container/queue' },
    ],
  },
  'coding-search': {
    minutes: 45,
    problem: 'Guess a number between 1 and 1,000,000 when the only answers are "higher" and "lower". If you always guess the middle of what is left, you need at most 20 guesses. Binary search does the same on a sorted array. The idea is simple. The bugs live at the boundaries, in a loop condition that is off by one, a `mid` that never moves, or an infinite loop on two elements.',
    sections: [
      {
        title: 'When to recognize it',
        body: `**Signals:** the array is sorted, or sorted and then rotated; the problem asks for O(log n); you need the first or last position of something; or the answer is a number where "if x works, every bigger x works too", such as the smallest speed that finishes a job in time.

In Big-O terms, O(log n) means each step halves the remaining range, so the step count is how many times you can halve n, which is about 20 for a million elements. A linear scan, O(n), may need a million steps.

An **invariant** is a statement that is true before every loop step. In binary search it says where the answer can still be, for example "if the target exists, it is inside the current range". Every update must keep the invariant true and make the range smaller, or the loop never ends.`,
      },
      {
        title: 'Closed and half-open ranges',
        body: `There are two common styles. In a **closed** range \`[lo, hi]\`, both \`lo\` and \`hi\` are still candidates. In a **half-open** range \`[lo, hi)\`, \`lo\` is a candidate and \`hi\` is not, like Python's \`range(lo, hi)\`. Pick one style and keep all four parts consistent with it.

| | Closed \`[lo, hi]\` | Half-open \`[lo, hi)\` |
|---|---|---|
| typical use | find an exact value | find the first position where a condition becomes true |
| start | \`lo = 0, hi = n - 1\` | \`lo = 0, hi = n\` |
| loop | \`while (lo <= hi)\` | \`while (lo < hi)\` |
| go right | \`lo = mid + 1\` | \`lo = mid + 1\` |
| go left | \`hi = mid - 1\` | \`hi = mid\` |
| when it ends | \`lo > hi\`: the range is empty, the target is absent | \`lo == hi\`: that position is the answer |

The half-open style gives the classic "lower bound", the first index whose value is at least the target:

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

Mixing styles causes the classic bugs. \`hi = n\` with \`lo <= hi\` reads \`nums[n]\`, one past the end. \`hi = mid\` with \`lo <= hi\` loops forever once \`lo == hi\`.

\`mid = lo + (hi - lo) / 2\` equals \`(lo + hi) / 2\`, but \`lo + hi\` can pass the \`int\` limit of 2,147,483,647 when you search over large answer values instead of indexes. Integer division rounds down, so in the half-open loop \`mid < hi\`, and both updates shrink the range. The library version, \`lower_bound(v.begin(), v.end(), target) - v.begin()\` from \`<algorithm>\`, is a good way to check your own.`,
      },
      {
        title: 'Practice Binary Search by hand',
        body: `Solve this one by hand before you read the harder worked example below.

**Binary Search.** Given a sorted array of distinct integers and a target, return the target's index or -1, in O(log n). Write it twice. First use the closed style, which returns \`mid\` on a match and otherwise moves \`lo\` or \`hi\` past \`mid\`. Then use \`lowerBound\`, and return \`i\` if \`i < n && nums[i] == target\`, else -1; the \`i < n\` test comes first so \`nums[n]\` is never read. On \`[-1, 0, 3, 5, 9, 12]\` with target 9, the closed version checks index 2, then 4, and returns 4. Test targets below and above every element, at each end, and a one-element array.`,
      },
    ],
    example: {
      title: 'Worked problem: Search in Rotated Sorted Array',
      steps: [
        '**Understand the problem.** A sorted array of distinct values was rotated at an unknown point, so `[0, 1, 2, 4, 5, 6, 7]` might become `[4, 5, 6, 7, 0, 1, 2]`. Return the index of `target`, or -1, in O(log n). Ask whether values are distinct (yes; repeats make it harder) and whether the array may be unrotated (yes).',
        '**Brute force first.** A linear scan is O(n) time and O(1) space. It is correct, and it ignores both the O(log n) requirement and the sorted structure.',
        `**Key observation.** Cut the range at \`mid\`. At least one half, \`[lo, mid]\` or \`[mid, hi]\`, is sorted, because the rotation point lies in at most one of them. If \`nums[lo] <= nums[mid]\`, the left half is sorted. In a sorted half, two comparisons tell you whether the target lies inside it. If it does, search there; otherwise search the other half. Each step still halves the range.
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

The close alternative writes \`nums[lo] < nums[mid]\` instead of \`<=\`. Try \`[3, 1]\` with target 1. At the start \`lo = mid = 0\`, and \`3 < 3\` is false, so the code treats \`[3, 1]\` as a sorted right half, decides 1 is not inside it, sets \`hi = -1\`, and returns -1. The \`<=\` is needed because when \`lo == mid\` the left half is one element, which is always sorted.`,
        '**Complexity and edge cases.** The range halves every step, so the time is O(log n) and the extra space O(1). Test one element (found and not found), an unrotated array, a two-element rotated array such as `[3, 1]`, and a target at either end. If values could repeat, `nums[lo] == nums[mid]` no longer tells you which half is sorted; say so and ask.',
      ],
      result: '`search([4, 5, 6, 7, 0, 1, 2], 0)` returns 4 after three steps. Each step discards only a half that cannot contain the target, so the invariant "if the target exists, it is in `[lo, hi]`" holds until the target is found or the range is empty.',
    },
    agentMistake: `Solve both by hand first, with a dry run on paper. Then ask an agent to review your code, list boundary cases, and explain the approach that finds the rotation point first. In agent-written binary search, check every line against one range style:

\`\`\`cpp
int lo = 0, hi = nums.size();      // a half-open start...
while (lo <= hi) { /* ... */ }     // ...with a closed loop: reads nums[n]
int mid = (lo + hi) / 2;           // overflows once lo + hi passes 2,147,483,647
if (nums[lo] < nums[mid]) { /* ... */ }  // rotated search: fails on [3, 1] with target 1
\`\`\`

These bugs survive the examples in the problem statement. A random test against a linear scan, shown below, finds them in seconds.`,
    verify: `Compare your function with a linear scan on many small random inputs. If they ever disagree, \`assert\` stops the program, and you can print that input.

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

Run it on https://godbolt.org with \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\`. Then change the \`<=\` in your rotated check to \`<\` and run again. The assert fires long before the 10,000 trials finish, which is why a random test is worth the five minutes it takes to write.`,
    misconception: {
      claim: 'Binary search only works on a fully sorted array.',
      correction: 'Binary search needs a test that tells you which half cannot contain the answer. A sorted array gives that test directly. In a rotated array one half is always sorted, and that is enough to discard the other half. The same idea works on a range of possible answers. If "speed x finishes in time" holds for every x above some value, you can binary search for the smallest such x with no array at all.',
    },
    recap: [
      'Binary search keeps an invariant about where the answer can be and halves the range at every step, which gives O(log n).',
      'Choose closed `[lo, hi]` or half-open `[lo, hi)`, and keep the start, the loop condition and both updates consistent with that choice.',
      'Write `mid = lo + (hi - lo) / 2`, and test the boundaries: empty, one element, two elements and both ends.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'Why write `mid = lo + (hi - lo) / 2` instead of `mid = (lo + hi) / 2`?',
        answer: 'Both give the same value when nothing overflows. `lo + hi` is computed first, and if both are above about 1.07 billion, the sum passes the `int` limit of 2,147,483,647. Signed overflow is undefined behavior, meaning the C++ standard sets no rule for the result, and in practice `mid` can turn negative. This happens when you search over large answer values instead of indexes. `hi - lo` cannot overflow when both are non-negative. The nearest wrong answer is that the forms round differently; for non-negative values both round down.',
      },
      {
        kind: 'scenario',
        question: `A teammate's lower bound uses \`while (lo < hi)\` with \`hi = nums.size()\`. They change \`hi = mid\` to \`hi = mid - 1\` "to make it faster". What breaks? Give an input.`,
        answer: 'Here `nums[mid] >= target` means `mid` itself may be the answer, so `hi = mid - 1` can throw it away. Take `nums = [1, 3, 5]` and `target = 3`. With `lo = 0` and `hi = 3`, `mid = 1`, and `nums[1] = 3` is not less than 3, so `hi` becomes 0. The loop ends and returns 0, but the first value at least 3 is at index 1. It is not meaningfully faster either; both versions are O(log n).',
      },
      {
        kind: 'transfer',
        question: 'Find Minimum in Rotated Sorted Array (distinct values): how do you binary search for the smallest value?',
        answer: 'Use `while (lo < hi)` with `lo = 0`, `hi = n - 1`, and compare `nums[mid]` with `nums[hi]`. If `nums[mid] > nums[hi]`, the drop to the minimum is right of `mid`, so `lo = mid + 1`. Otherwise the minimum is at `mid` or left of it, so `hi = mid`. The invariant is "the minimum is in `[lo, hi]`", and the loop ends with `lo == hi` on it. On `[3, 4, 5, 1, 2]` it checks 5 (go right), then 1 (keep it with `hi = mid`), and returns 1. The nearest wrong version compares with `nums[lo]`. On an unrotated array such as `[1, 2, 3]`, `nums[mid] > nums[lo]` sends the search right and misses the minimum at index 0.',
      },
    ],
    sources: [
      { title: 'LeetCode 704: Binary Search', url: 'https://leetcode.com/problems/binary-search/' },
      { title: 'LeetCode 33: Search in Rotated Sorted Array', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/' },
      { title: 'cppreference: std::lower_bound', url: 'https://en.cppreference.com/w/cpp/algorithm/lower_bound' },
    ],
  },
  'coding-talk': {
    minutes: 25,
    problem: 'Two candidates write the same correct code. One types in silence for 20 minutes and says "done". The other asks two questions, names a slow solution and its cost, explains a faster idea, and finds a bug by tracing an example before the interviewer points it out. The second candidate usually makes a much stronger impression, because the interviewer can only grade the thinking you say out loud.',
    sections: [
      {
        title: 'The eight steps',
        body: `A rough plan for a 45-minute round with one problem:

1. **Clarify (2 to 3 minutes).** Repeat the problem in your own words. Ask about input size, value ranges, negatives, duplicates, empty input, whether the input is sorted, whether you may modify it, and the output format.
2. **Examples (2 minutes).** Write one normal example and one edge case, and work out the expected output by hand.
3. **Brute force (2 minutes).** Describe the simplest correct solution and its cost. You usually do not need to code it.
4. **Optimize (5 to 10 minutes).** Name the work the brute force repeats, look for a pattern signal, then ask, "Does this approach sound good before I code it?"
5. **State the complexity.** Time and extra space in **Big-O**, which describes how cost grows with the input size n, keeping only the fastest-growing part.
6. **Code (about 15 minutes).** Narrate in short phrases, with clear names and small helpers. If your loop relies on an **invariant**, a fact true at the start of every iteration, say it.
7. **Test (5 minutes).** Do a **dry run**, which means tracing the code on your example line by line and writing down the variable values. Then check the edge cases from step 1.
8. **Tradeoffs (2 minutes).** Memory against time, what changes for much larger input, and what you would add in production.

Use the constraints to pick a target. A simple C++ loop does very roughly 100 million basic steps per second. If n can reach 100,000, O(n²) means about 10 billion steps, too slow, so aim for O(n log n) or O(n). If n is at most 1,000, O(n²) is fine.`,
      },
      {
        title: 'Phrases you can use',
        body: `| Step | What you can say |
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
        body: `**When you are stuck:**

- Keep talking. A silent minute gives the interviewer nothing to grade and no way to help.
- Return to the brute force and name its repeated work. Repeated searching suggests a hash map; summing the same ranges again suggests a running sum or a window.
- Run through the signals. Sorted input suggests binary search or two pointers; "contiguous" suggests a sliding window; "pairs" or "count" suggests a hash map; "most recent unmatched" suggests a stack; "level" or "fewest steps" suggests BFS.
- Solve a tiny example by hand and watch what you do.
- Ask a specific question, such as "Would it help to sort the array first?" A vague "What should I do?" shows no reasoning.

**When the interviewer gives a hint:** repeat it in your own words, say what it changes in your plan (including the new complexity), and continue. A short "thanks, that helps" is enough; do not pretend you already had the idea. If you forget a C++ function name, say so and write a clear helper or the closest call you know. A small syntax slip usually costs less than a long silence.`,
      },
    ],
    example: {
      title: 'Sample transcript: Contains Duplicate',
      steps: [
        `**Clarify.**
Interviewer: "Given an integer array, return true if any value appears at least twice."
You: "Can it be empty, and how large can it be? May I modify it?"
Interviewer: "It can be empty, up to 100,000 elements, and please don't modify it."`,
        `**Examples and brute force.**
You: "1, 2, 3, 1 gives true; 1, 2, 3 and the empty array give false. Comparing every pair is O(n²) time and O(1) space, about 5 billion comparisons at 100,000 elements, so too slow."`,
        `**Optimize and agree.**
You: "Sorting a copy puts equal values side by side, in O(n log n) time plus O(n) space for the copy. A hash set is faster. I check whether each value is already in the set, then insert it. That's O(n) on average, with O(n) space. Shall I code the hash set?"
Interviewer: "Go ahead."`,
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
      result: 'Before saying "done", the candidate gave the constraints, two approaches with costs, agreement before coding, a dry run and two edge cases. The code is eight lines; most of what the interviewer graded happened around it.',
    },
    agentMistake: `Use an agent as a mock interviewer, after you have practiced the patterns by hand. Ask: "Act as an interviewer. Give me one medium problem. Do not show code. Give a hint only when I ask, one sentence each." Solve it out loud or in writing, then ask it to grade your transcript against the eight steps and list the edge cases you skipped.

Watch its failures. It may accept "it's fast" where a real interviewer would ask for the Big-O, and its "hint" may be the whole solution. When it reviews code, it may praise hidden O(n²) work, such as \`v.erase(v.begin())\` or \`find\` on a vector inside a loop, and miss an unsigned \`size() - 1\` underflow or an \`operator[]\` lookup that inserts keys. Check its review against the trap lists in the earlier lessons.`,
    verify: `- Solve one problem in 45 minutes in a plain text editor with no autocomplete and no AI, talking the whole time. Record your screen and voice.
- Play it back and tick off the eight steps. Note every silence longer than a minute and what you could have said.
- Paste the final code into https://godbolt.org with \`-std=c++17 -Wall -Wextra -g -fsanitize=address,undefined\`, and add the asserts you named while testing. A bug your spoken dry run missed shows up here.
- Practice at least once with a classmate as the interviewer. A person interrupts and follows up in ways an agent rarely does.`,
    misconception: {
      claim: 'Reaching the optimal solution quickly is all that counts, and talking only slows you down.',
      correction: 'In a fresher round, interviewers usually score problem solving, communication, code quality and testing together. A silent candidate with optimal code and one unnoticed bug gives little evidence for the first two and fails the last. A candidate who states a brute force, improves it, and catches their own bug in a dry run shows all four, even after a hint.',
    },
    recap: [
      'Follow clarify, examples, brute force, optimize, complexity, code, test and tradeoffs, and say each step out loud.',
      'Pick a target complexity from the constraints; about 100 million simple steps per second is a useful rough limit.',
      `When stuck, name the brute force's repeated work and check the pattern signals; when given a hint, restate it, connect it to your plan, and continue.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: 'The interviewer says n can be up to 100,000. Is an O(n²) solution fast enough? Explain with numbers.',
        answer: 'Probably not. O(n²) is about 10 billion basic steps; at roughly 100 million per second that is around 100 seconds, while typical limits are a second or two. Aim for O(n log n), about 1.7 million steps here, or O(n). Still mention the O(n²) brute force first as a starting point. The nearest wrong answer is "yes, computers are fast"; growing from n to n² matters far more than the machine.',
      },
      {
        kind: 'scenario',
        question: 'Ten minutes in, you have a brute force and no faster idea, and you have been silent for two minutes. What do you do next?',
        answer: 'Start talking again. State the brute force and its cost, then name the work it repeats. Go through the signals out loud: is the input sorted, is the answer a contiguous range, am I searching for a partner? Try a tiny example by hand. If nothing appears, ask a specific question such as "Would sorting help here?" The nearest wrong move is to keep thinking in silence until you have a full answer, which leaves the interviewer nothing to grade and no chance to help.',
      },
      {
        kind: 'transfer',
        question: 'For a pair-sum problem, the interviewer hints, "What if the array were sorted?" How do you use the hint, and what new issue appears if the problem asks for the original indexes?',
        answer: 'Restate it: "If it were sorted, I could put a pointer at each end, move the left one when the sum is too small and the right one when it is too large." Then give the cost: sorting is O(n log n) and the scan is O(n) with O(1) extra space, against O(n) time and O(n) space for the hash map. Sorting moves elements, so the original indexes are lost; sort (value, original index) pairs and return the stored indexes. The nearest wrong use of the hint is to return positions in the sorted array as if they were the original ones.',
      },
    ],
    sources: [
      { title: 'Tech Interview Handbook: coding interview cheatsheet', url: 'https://www.techinterviewhandbook.org/coding-interview-cheatsheet/' },
      { title: 'NeetCode practice', url: 'https://neetcode.io/practice' },
    ],
  },
};
