import type { PracticeSet } from '../lesson-types';

/** Joins the three parts every solution has: the plan in words, the C++, and a walk-through of one input. */
const solution = (plan: string, code: string, walkThrough: string) =>
  `${plan.trim()}\n\n\`\`\`cpp\n${code.trim()}\n\`\`\`\n\n${walkThrough.trim()}`;

/** Practice for the coding lessons in the interview-ready core. Filled per lesson id. */
export const corePractice: PracticeSet = {
  'coding-basics': [
    {
      title: 'Running Sum of 1d Array',
      url: 'https://leetcode.com/problems/running-sum-of-1d-array/',
      level: 'warm-up',
      prompt: `You get an array of numbers. Build a new array where each position holds the total of every number up to and including that position. For \`[3, 1, 2]\`, the answer is \`[3, 4, 6]\`.`,
      hint: `You don't need to add everything up again at each position. Keep one running total while you walk the array from left to right. What do you add to it at each step, and when do you copy it into the answer?`,
      solution: solution(
        `**Plan.** Look at the example again. The last answer, 6, is just the answer before it, 4, plus the new number, 2. So you never have to add up the earlier numbers a second time. You only need to remember the total so far.

Start a variable \`total\` at 0, and an empty answer vector. Walk the numbers once. At each number, add it to \`total\`, then push \`total\` onto the end of the answer.

Before the code, one thing about how these solutions are laid out. Every problem here comes from LeetCode, a practice site that runs your code against its own tests, and LeetCode expects one fixed layout. It creates an object of a class named \`Solution\` and calls your function on it. So your function goes inside \`class Solution { public: ... };\`. The word \`public:\` lets code outside the class call your function.

LeetCode also fixes the function's first line, and you keep it exactly as given. That's why the parameter is \`vector<int>& nums\` even though the function only reads it. In your own code, the basics lesson's \`const vector<int>&\` would be the better choice.

LeetCode already includes the headers for you. Writing them out anyway makes the code complete, so it also builds with your own compiler.`,
        `
#include <vector>
using namespace std;

class Solution {          // LeetCode creates a Solution and calls runningSum on it
public:                   // public: callable from outside the class
    vector<int> runningSum(vector<int>& nums) {
        vector<int> answer;                  // starts empty
        int total = 0;                       // the sum of every number seen so far
        for (int x : nums) {                 // x is a copy of each number, which is fine for an int
            total += x;
            answer.push_back(total);         // add the running total at the end
        }
        return answer;
    }
};
`,
        `**Walk-through** with \`[3, 1, 2]\`. Let's follow \`total\` and the answer as \`x\` takes each number in turn:

1. \`x = 3\`: \`total\` becomes 3, and the answer is \`[3]\`.
2. \`x = 1\`: \`total\` becomes 4, and the answer is \`[3, 4]\`.
3. \`x = 2\`: \`total\` becomes 6, and the answer is \`[3, 4, 6]\`.

Notice that each step does the same small amount of work, one addition and one push, however long the array is. One pass over the n numbers, with fixed work per number, is what makes this O(n).

So could \`total\` ever get too big for an \`int\`? Not here. LeetCode's limits keep every total within about 1 billion, so \`int\` is enough. If the values could be larger, you would make \`total\` and the answer \`long long\`.`,
      ),
      complexity: 'O(n) time: one pass over the numbers; O(1) extra memory besides the answer: only `total`.',
    },
    {
      title: 'Fizz Buzz',
      url: 'https://leetcode.com/problems/fizz-buzz/',
      level: 'easy',
      prompt: `For each whole number from 1 to n, return one string: "FizzBuzz" when the number divides evenly by both 3 and 5, "Fizz" when it divides only by 3, "Buzz" when it divides only by 5, and otherwise the number written as text. For n = 5, the answer is \`["1", "2", "Fizz", "4", "Buzz"]\`.`,
      hint: `The \`%\` operator gives the remainder after a division, so \`i % 3 == 0\` means \`i\` divides evenly by 3, with nothing left over. Now think about 15. It divides by 3, by 5, and by both. In which order must you test the cases so that 15 doesn't stop at "Fizz"? To turn a number into text, use \`to_string\`.`,
      solution: solution(
        `**Plan.** Loop \`i\` from 1 to n, and push one string per number onto the answer.

The only real decision is the order of the tests, and it trips up a lot of people. A number that divides by both 3 and 5 also divides by 3 alone. So if you test "divides by 3" first, 15 matches it, becomes "Fizz", and never reaches the FizzBuzz case. That's why the strictest case goes first.

How do you test "divides by both 3 and 5"? You could write \`i % 3 == 0 && i % 5 == 0\`. But there's a shorter way. A number that divides by both 3 and 5 is exactly a number that divides by 15, so the code tests \`i % 15 == 0\`.`,
        `
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    vector<string> fizzBuzz(int n) {
        vector<string> answer;
        for (int i = 1; i <= n; i++) {                      // 1 to n, including n
            if (i % 15 == 0) answer.push_back("FizzBuzz");  // % is the remainder: 0 means it divides evenly
            else if (i % 3 == 0) answer.push_back("Fizz");
            else if (i % 5 == 0) answer.push_back("Buzz");
            else answer.push_back(to_string(i));            // the number as text, such as "7"
        }
        return answer;
    }
};
`,
        `**Walk-through** with n = 5:

1. \`i = 1\` and \`i = 2\` divide by none of 15, 3 and 5, so the answer gets "1" and "2".
2. \`i = 3\`: \`3 % 15\` is 3, not 0, so the first test fails. But \`3 % 3\` is 0, so the answer gets "Fizz".
3. \`i = 4\` gives "4". Then \`i = 5\` gives "Buzz", because \`5 % 5\` is 0.

The answer is \`["1", "2", "Fizz", "4", "Buzz"]\`.

So what happens at 15, the number the test order was all about? With n = 15, the last string is "FizzBuzz", because the very first test, \`15 % 15 == 0\`, is already true. The \`else if\` tests below it never run.`,
      ),
      complexity: 'O(n) time: one step per number; O(1) extra memory besides the answer.',
    },
  ],
  'coding-containers': [
    {
      title: 'Intersection of Two Arrays',
      url: 'https://leetcode.com/problems/intersection-of-two-arrays/',
      level: 'warm-up',
      prompt: `You get two arrays. Return the values that appear in both, listing each shared value only once, in any order. For \`[4, 9, 5]\` and \`[9, 4, 9, 8, 4]\`, the answer is \`[9, 4]\` or \`[4, 9]\`.`,
      hint: `Put the first array into an \`unordered_set\`, so you can ask "is this value in the first array?" in one step. Then walk the second array. It can hold the same value more than once, so how do you make sure a shared value is added to the answer only once?`,
      solution: solution(
        `**Plan.** LeetCode calls the two arrays \`nums1\` and \`nums2\`. For each value in \`nums2\`, you want to ask one question: is it also in \`nums1\`? Searching \`nums1\` from start to end would mean a full pass for every single value. An \`unordered_set\` answers the same question in O(1) time on average. It also keeps only one copy of each value, which already takes care of repeats inside \`nums1\`.

So put every value of \`nums1\` into the set. You don't need a loop of \`insert\` calls for that. The containers lesson built a vector straight from a map's range, and a set can be built the same way: \`inFirst(nums1.begin(), nums1.end())\` inserts every value in that range, which here is all of \`nums1\`. Then walk \`nums2\`. When a value is in the set, add it to the answer.

Here's the catch: \`nums2\` can repeat a value too. In the example, 9 appears twice. So as soon as you add a value to the answer, erase it from the set. The next copy of that value in \`nums2\` won't find it, so it won't be added again.

The code below writes \`if (inFirst.count(x))\` without the \`> 0\` you saw in the containers lesson. \`count\` returns 1 or 0, and C++ turns every nonzero number into \`true\` and 0 into \`false\`. So the line reads "if \`x\` is in the set". C# wouldn't accept an \`int\` as a condition, but C++ does.

One reminder before the code. LeetCode creates an object of a class named \`Solution\` and calls your function on it. That's why the function sits inside \`class Solution { public: ... };\`, where \`public:\` lets LeetCode call it. LeetCode already includes the headers. Writing them out anyway means the same code also builds with your own compiler.`,
        `
#include <unordered_set>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> intersection(vector<int>& nums1, vector<int>& nums2) {
        unordered_set<int> inFirst(nums1.begin(), nums1.end());  // every value of nums1, once each
        vector<int> answer;
        for (int x : nums2) {
            if (inFirst.count(x)) {        // count is 1 when x is in the set: x is in both arrays
                answer.push_back(x);
                inFirst.erase(x);          // so a repeat of x in nums2 is not added again
            }
        }
        return answer;
    }
};
`,
        `**Walk-through** with \`nums1 = [4, 9, 5]\` and \`nums2 = [9, 4, 9, 8, 4]\`. The set starts as {4, 9, 5}, and each row is one value \`x\` from \`nums2\`:

| x | in the set? | answer | set afterwards |
|---|---|---|---|
| 9 | yes | [9] | {4, 5} |
| 4 | yes | [9, 4] | {5} |
| 9 | no, already erased | [9, 4] | {5} |
| 8 | no | [9, 4] | {5} |
| 4 | no, already erased | [9, 4] | {5} |

Notice the third and fifth rows. The second 9 and the second 4 find nothing, because their first copies erased them from the set. That's what keeps the answer at \`[9, 4]\` instead of \`[9, 4, 9, 4]\`.`,
      ),
      complexity: 'O(n + m) time on average: one pass over each array with O(1) average set operations; O(n) memory: the set built from the first array.',
    },
    {
      title: 'Last Stone Weight',
      url: 'https://leetcode.com/problems/last-stone-weight/',
      level: 'easy',
      prompt: `Again and again, take the two heaviest stones from a pile and smash them together. Equal weights destroy both, and otherwise only the heavier stone survives, with the difference as its new weight. Return the weight of the stone left at the end, or 0 if none is left: for \`[2, 7, 4, 1, 8, 1]\`, that's 1.`,
      hint: `You need "the heaviest stone" again and again, and the pile keeps changing as survivors go back in. Which container from this lesson always hands out the largest item first?`,
      solution: solution(
        `**Plan.** Why not sort the stones once? Because every smash can put a new stone back into the pile, and it might belong anywhere in the order. You would have to sort again after every smash. What you want is a container that always knows its largest item, even while items come and go.

That's a \`priority_queue<int>\`. It keeps the heaviest stone on top, and both \`push\` and \`pop\` take only O(log n) time.

So put every stone into the queue. As with the set in the last problem, you can build it straight from a range, \`heap(stones.begin(), stones.end())\`, instead of pushing the stones one at a time. While at least two stones remain, take the top two. If their weights differ, push the difference back in. When the loop ends, return the last stone, or 0 if the queue is empty.

Watch out for one trap. \`pop()\` returns nothing. It only removes the top. So read \`top()\` before each \`pop()\`, or the value is gone before you've looked at it.`,
        `
#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    int lastStoneWeight(vector<int>& stones) {
        priority_queue<int> heap(stones.begin(), stones.end());  // every stone, heaviest on top
        while (heap.size() > 1) {
            int first = heap.top();         // the heaviest
            heap.pop();                     // pop() returns nothing, so we read top() first
            int second = heap.top();        // the next heaviest
            heap.pop();
            if (first != second) heap.push(first - second);  // the survivor goes back in
        }
        if (heap.empty()) return 0;         // every stone was destroyed
        return heap.top();
    }
};
`,
        `**Walk-through** with \`[2, 7, 4, 1, 8, 1]\`. Each step takes the two heaviest stones:

1. Smash 8 and 7. The survivor weighs 1, so the stones are 4, 2, 1, 1, 1.
2. Smash 4 and 2. The survivor weighs 2, so the stones are 2, 1, 1, 1.
3. Smash 2 and 1. The survivor weighs 1, so the stones are 1, 1, 1.
4. Smash 1 and 1. Both are destroyed, leaving one stone of weight 1.

Now only one stone is left, so \`heap.size() > 1\` is false and the loop stops. The queue isn't empty, so the function returns its top, which is 1.

Notice step 3. The 2 it smashes is the brand-new stone that step 2 pushed back, and the queue had already put it on top. That's the job a single sort up front couldn't do.`,
      ),
      complexity: 'O(n log n) time: at most n − 1 smashes, each a few O(log n) heap operations; O(n) memory: the heap holds every stone.',
    },
  ],
  'coding-hashing': [
    {
      title: 'Contains Duplicate',
      url: 'https://leetcode.com/problems/contains-duplicate/',
      level: 'warm-up',
      prompt: `You get an array of integers. Return true if some value appears two or more times, and false if every value is different. \`[1, 2, 3, 1]\` gives true, and \`[1, 2, 3]\` gives false.`,
      hint: `Walk the array once and remember every value you've passed. When you reach the next value, what should you ask before you remember it?`,
      solution: solution(
        `**Plan.** Picture reading the numbers aloud, one at a time, while you keep a note of the numbers you've already said. A repeat is a number that's already in your note when you reach it.

In code, that note is an \`unordered_set<int>\` called \`seen\`. It holds the values that came before the current one. Here's where the picture stops matching. To check a note on paper, you'd read it from the top. The set answers "have I seen this?" in one step on average, without reading every entry.

So for each number, first ask whether it's already in \`seen\`. If it is, you've found a repeat, so return true. If not, add it and move on. If the loop reaches the end, no value repeated, so return false.

Why ask before you add? If you added first, every number would find itself in the set, and the function would return true on the very first number.`,
        `
#include <unordered_set>
#include <vector>
using namespace std;

class Solution {          // LeetCode creates a Solution and calls containsDuplicate on it
public:
    bool containsDuplicate(vector<int>& nums) {
        unordered_set<int> seen;               // every value before the current one
        for (int x : nums) {
            if (seen.count(x)) return true;    // count is 1 when x is already there: a repeat
            seen.insert(x);
        }
        return false;                          // the loop ended, so no value repeated
    }
};
`,
        `**Walk-through** with \`[1, 2, 3, 1]\`:

1. \`x = 1\`: \`seen\` is empty, so add 1. \`seen\` = {1}.
2. \`x = 2\`, then \`x = 3\`: neither is in \`seen\`, so \`seen\` = {1, 2, 3}.
3. \`x = 1\`: 1 is already in \`seen\`, so return true.

Is there another way? Yes. You can sort and then compare each value with its neighbor, as in the basics lesson. That takes O(n log n) time instead of O(n). And here's the catch with memory: a sorted copy still costs O(n), just like the set. Sorting only saves memory if you're allowed to sort \`nums\` itself.`,
      ),
      complexity: 'O(n) time on average: one pass with O(1) average set operations; O(n) memory: the set can hold every value.',
    },
    {
      title: 'Two Sum',
      url: 'https://leetcode.com/problems/two-sum/',
      level: 'easy',
      prompt: `Given an array and a target number, find two different positions whose values add up to the target, and return those two indexes. Exactly one such pair exists. For \`nums = [3, 2, 4]\` and \`target = 6\`, the answer is \`[1, 2]\`, not \`[0, 0]\`, because you can't use one position twice.`,
      hint: `For each value, you already know the partner it needs: the target minus the value. Where can you look that partner up in one step? And what must you store there, and when?`,
      solution: solution(
        `**Plan.** This is the hashing lesson's worked example, in the layout LeetCode expects. Here's the key idea. When you reach a value, you don't scan the array for its partner. You compute what the partner must be. If the target is 6 and the value is 2, the partner must be 4. So the only question left is whether you've already seen a 4, and at which index.

That's a job for an \`unordered_map<int, int>\`. It maps each value you've seen so far to the index where it appeared. Then, for each index \`i\`:

1. Compute the partner, \`need = target - nums[i]\`.
2. Look \`need\` up in the map. If it's there, return its index and \`i\`.
3. Only now store \`nums[i]\` with its index \`i\`.

The order of steps 2 and 3 matters. When you look up \`need\`, the map holds only the elements before \`i\`, never \`i\` itself. That's why a position can never be paired with itself. Two equal values at different positions still can, as the walk-through below shows.`,
        `
#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> indexOf;                   // value -> index where it appeared
        for (int i = 0; i < (int)nums.size(); i++) {
            int need = target - nums[i];                   // the partner nums[i] needs
            auto it = indexOf.find(need);                  // an iterator to the entry, or end()
            if (it != indexOf.end()) return {it->second, i};  // found: its index, then ours
            indexOf[nums[i]] = i;                          // store only after the lookup
        }
        return {};                                         // no pair (LeetCode promises one exists)
    }
};
`,
        `**Walk-through** with \`nums = [3, 3]\` and \`target = 6\`. This input has a repeated value, so it's a good test of the step order:

1. \`i = 0\`: \`need\` is 3. The map is empty, so nothing is found. Store 3 → 0.
2. \`i = 1\`: \`need\` is 3. The map holds 3 → 0, so return \`[0, 1]\`.

So what if you stored before the lookup? At \`i = 0\`, you'd store 3 → 0 first, then look up 3 and find it right away. The function would return \`[0, 0]\`, which uses one element twice.`,
      ),
      complexity: 'O(n) time on average: one pass with one O(1) average lookup per element; O(n) memory: the map from values to indexes.',
    },
    {
      title: 'Valid Anagram',
      url: 'https://leetcode.com/problems/valid-anagram/',
      level: 'easy',
      prompt: `Two lowercase strings are **anagrams** when they use the same letters, each the same number of times, so one is a rearrangement of the other. Return whether \`s\` and \`t\` are anagrams. "listen" and "silent" give true, and "rat" and "car" give false.`,
      hint: `You never need to rearrange anything. What could you count for each of the 26 letters? And what must be true of those counts at the end?`,
      solution: solution(
        `**Plan.** Start with a cheap check. If the lengths differ, the strings can't be anagrams, so return false.

Otherwise, keep 26 counters, one per letter. Walk \`s\` and add 1 to the counter of each letter you see. Then walk \`t\` and subtract 1 for each letter. If both strings use the same letters the same number of times, every addition is canceled out by a subtraction. So the strings are anagrams exactly when every counter ends at 0.

How do you find a letter's counter? Remember from the basics lesson that every \`char\` is stored as a small number, called its character code. The lowercase letters have consecutive codes. So \`c - 'a'\` is 0 for 'a', 1 for 'b', and so on up to 25 for 'z'. That number is the letter's slot in the array.

One note on the function's first line. LeetCode passes \`s\` and \`t\` by value, so each call copies both strings. Keep LeetCode's version here. In your own code, \`const string&\` avoids the copy.`,
        `
#include <string>
using namespace std;

class Solution {
public:
    bool isAnagram(string s, string t) {
        if (s.size() != t.size()) return false;   // different lengths can never match
        int count[26] = {};                        // 26 zeros, one per letter from a to z
        for (char c : s) count[c - 'a']++;         // c - 'a' is 0 for 'a' and 25 for 'z'
        for (char c : t) count[c - 'a']--;
        for (int k = 0; k < 26; k++) {
            if (count[k] != 0) return false;       // this letter appears a different number of times
        }
        return true;
    }
};
`,
        `**Walk-through** with \`s = "rat"\` and \`t = "car"\`. Both have length 3, so the counting starts:

1. After walking \`s\`: r = 1, a = 1, t = 1.
2. After walking \`t\`: c = -1, a = 0, r = 0, and t is still 1.
3. The check loop reaches \`count[2]\`, the counter for 'c', which is -1, so it returns false.

Notice that two counters are wrong here, 'c' and 't'. The loop stops at 'c' only because 'c' comes first in the alphabet. Either one alone would be enough to say false.

So why does a fixed 26-slot array work? Because LeetCode promises lowercase letters only. If the strings could hold any characters, you would use an \`unordered_map<char, int>\` of counts instead.`,
      ),
      complexity: 'O(n) time: two passes over the strings and 26 checks; O(1) memory: the 26-slot array does not grow with n.',
    },
    {
      title: 'Group Anagrams',
      url: 'https://leetcode.com/problems/group-anagrams/',
      level: 'medium',
      prompt: `Split a list of lowercase words into groups, so that the words in each group are anagrams of each other. The groups, and the words inside each group, can come in any order. For \`["eat", "tea", "tan", "ate", "nat", "bat"]\`, one answer is \`[["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]\`.`,
      hint: `What do "eat", "tea" and "ate" have in common that "tan" doesn't? Suppose you could turn every word into one label that all its anagrams share. Which container would collect the words under their label?`,
      solution: solution(
        `**Plan.** You could compare every word with every other word, but the number of pairs grows like n². Here's a better question: what stays the same when you rearrange a word's letters? The letters themselves. Sort them, and "eat", "tea" and "ate" all turn into "aet". So the sorted word works as a label that every anagram shares.

Now you need a container that collects words under a label. That's an \`unordered_map<string, vector<string>>\`. Its key is the sorted word, and its value is the list of words that share that key.

For each word, sort a copy of it to get the key, then append the word to that key's list. When every word is placed, copy each list into the answer.`,
        `
#include <algorithm>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        unordered_map<string, vector<string>> groups;  // sorted letters -> the words that have them
        for (const string& word : strs) {
            string key = word;                         // a copy, so the word itself stays unchanged
            sort(key.begin(), key.end());              // "tea" becomes "aet"
            groups[key].push_back(word);               // operator[] creates an empty list the first time
        }
        vector<vector<string>> answer;
        for (const auto& [key, words] : groups) {      // every (key, list) pair, in any order
            answer.push_back(words);
        }
        return answer;
    }
};
`,
        `**Walk-through** with \`["eat", "tea", "tan", "ate", "nat", "bat"]\`. Each row places one word in the map:

| word | key | groups afterwards |
|---|---|---|
| eat | aet | aet: [eat] |
| tea | aet | aet: [eat, tea] |
| tan | ant | aet: [eat, tea], ant: [tan] |
| ate | aet | aet: [eat, tea, ate], ant: [tan] |
| nat | ant | aet: [eat, tea, ate], ant: [tan, nat] |
| bat | abt | aet: [eat, tea, ate], ant: [tan, nat], abt: [bat] |

Notice what happens the first time a key shows up, as with "eat", "tan" and "bat". There's no list for it yet, so \`groups[key]\` creates an empty one, and the word goes into it. You never have to check whether the key exists.

After the last word, the final loop copies the three lists into the answer, in whatever order the map stores them.`,
      ),
      complexity: 'O(n · k log k) time for n words of length up to k: each word is sorted once, and hashing a k-letter key is O(k); O(n · k) memory: every word is stored once in the map.',
    },
    {
      title: 'Top K Frequent Elements',
      url: 'https://leetcode.com/problems/top-k-frequent-elements/',
      level: 'medium',
      prompt: `Given an array and a number k, return the k values that appear most often, in any order. You can assume only one set of k values is correct. For \`[1, 1, 1, 2, 2, 3]\` and k = 2, the answer is \`[1, 2]\`.`,
      hint: `Count first. Sorting the values by their counts works, but it costs O(n log n). What's the largest count any value can have? Could that limit let you group the values by count without sorting?`,
      solution: solution(
        `**Plan.** The first step is plain counting. Count each value with an \`unordered_map<int, int>\`.

Now you need the values with the highest counts. Sorting the (value, count) pairs by count takes O(n log n), and that's a fine first answer to give in an interview. But you can skip the sort, thanks to one observation: no value can appear more than n times. So every count is a whole number from 1 to n.

That means you can keep one list for every possible count. These lists are called **buckets**. The hashing lesson used the same word for the lists inside a hash map, but don't mix them up. These buckets are simpler: no hash function is involved, and a value's count alone picks its bucket.

Call the buckets \`byCount\`, so \`byCount[c]\` holds the values that appear exactly \`c\` times. You need a slot for every count up to n. Vector indexes start at 0, so that takes \`n + 1\` slots, and slot 0 simply stays empty.

Then walk the buckets from count n down to 1, and collect values until you have k.`,
        `
#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        unordered_map<int, int> count;              // value -> how many times it occurs
        for (int x : nums) count[x]++;              // operator[] starts a new value at 0

        int n = nums.size();
        vector<vector<int>> byCount(n + 1);         // byCount[c]: the values that occur exactly c times
        for (const auto& [value, times] : count) {
            byCount[times].push_back(value);
        }

        vector<int> answer;
        for (int c = n; c >= 1; c--) {              // from the highest possible count down
            for (int value : byCount[c]) {
                answer.push_back(value);
                if ((int)answer.size() == k) return answer;
            }
        }
        return answer;                              // only reached if k exceeds the number of distinct values
    }
};
`,
        `**Walk-through** with \`[1, 1, 1, 2, 2, 3]\` and k = 2:

1. Counting gives 1 → 3, 2 → 2 and 3 → 1.
2. With n = 6 there are buckets 0 to 6: \`byCount[3]\` = [1], \`byCount[2]\` = [2], \`byCount[1]\` = [3], and the rest are empty.
3. The loop starts at the top and finds buckets 6, 5 and 4 empty. Bucket 3 adds the value 1, and bucket 2 adds the value 2. The answer now holds k = 2 values, so it returns \`[1, 2]\`.

Notice that walking the buckets from the top hands you the values already ordered by count. That's the sort you didn't have to do.`,
      ),
      complexity: 'O(n) time on average: counting is one pass, and the buckets hold each distinct value once; O(n) memory: the map and the buckets.',
    },
    {
      title: 'Product of Array Except Self',
      url: 'https://leetcode.com/problems/product-of-array-except-self/',
      level: 'medium',
      prompt: `For every position in an array, return the product of all the other numbers, and do it without using division. For \`[1, 2, 3, 4]\`, the answer is \`[24, 12, 8, 6]\`.`,
      hint: `Split the problem. The product of everything except position i is two parts multiplied together: everything to the left of i, and everything to the right. Can one pass build each part?`,
      solution: solution(
        `**Plan.** Why not multiply everything together and divide by each number? The problem forbids division, and a zero in the array would break it anyway. So look at what "everything except position \`i\`" really means. It's everything to the left of \`i\`, times everything to the right of \`i\`.

Each part can be built with a running product. That's the running sum from the basics practice, with multiplication instead of addition and one change in order. Running Sum added the number first and then stored the total, so each position included itself. Here each position must leave itself out, so you store first and multiply after. If you copied Running Sum's order, the first pass on \`[1, 2, 3, 4]\` would store \`[1, 2, 6, 24]\`, and every position would include its own number.

1. Walk left to right with a running product \`left\`, starting at 1. At each \`i\`, it holds the product of everything before \`i\`. Store it in \`answer[i]\`, and only then multiply \`nums[i]\` into \`left\`, ready for \`i + 1\`.
2. Walk right to left with a running product \`right\`, starting at 1. At each \`i\`, it holds the product of everything after \`i\`. Multiply it into \`answer[i]\`, then multiply \`nums[i]\` into \`right\`.

After both passes, each position holds left part × right part. Notice that there's no hash map this time. The two running products do all the remembering.`,
        `
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> answer(n, 1);
        int left = 1;                        // product of everything left of i
        for (int i = 0; i < n; i++) {
            answer[i] = left;                // for now, answer[i] holds only the left part
            left *= nums[i];
        }
        int right = 1;                       // product of everything right of i
        for (int i = n - 1; i >= 0; i--) {   // walk backwards
            answer[i] *= right;              // left part times right part
            right *= nums[i];
        }
        return answer;
    }
};
`,
        `**Walk-through** with \`[1, 2, 3, 4]\`:

1. The left-to-right pass stores the left products: \`answer\` = [1, 1, 2, 6]. Position 0 gets 1, because nothing is to its left.
2. The right-to-left pass multiplies in the right products 1, 4, 12 and 24, starting from the end. \`answer[3]\` = 6 × 1 = 6, \`answer[2]\` = 2 × 4 = 8, \`answer[1]\` = 1 × 12 = 12, and \`answer[0]\` = 1 × 24 = 24.

The result is \`[24, 12, 8, 6]\`.

So what happens with a zero? Nothing special, and the code needs no extra case for it. \`[0, 2, 3]\` gives \`[6, 0, 0]\`, because only position 0 leaves the zero out of its product.

Could the products get too big for an \`int\`? LeetCode promises that every left and right product fits in an \`int\`, so not here.`,
      ),
      complexity: 'O(n) time: two passes; O(1) extra memory besides the answer: only `left` and `right`.',
    },
  ],
  'coding-pointers': [
    {
      title: 'Reverse String',
      url: 'https://leetcode.com/problems/reverse-string/',
      level: 'warm-up',
      prompt: `Reverse an array of characters **in place**. That means you change the array you were given, instead of building a new one. \`["h", "e", "y"]\` becomes \`["y", "e", "h"]\`.`,
      hint: `Put one index at each end. What do you do with the two characters they point at? And how do the indexes move afterwards?`,
      solution: solution(
        `**Plan.** Think about what reversing actually does. The first character trades places with the last, the second with the second-to-last, and so on toward the middle. So you only need two indexes, one at each end.

Put \`left\` at the first index and \`right\` at the last. While \`left < right\`, swap the two characters, then move both indexes one step inward. When they meet or cross, every pair has traded places, and you're done.

Notice that the function returns nothing. Its return type is \`void\`. So how does the caller see the change? Look at the parameter, \`vector<char>& s\`. The \`&\` makes \`s\` a reference. A **reference** is another name for an object that already exists, so \`s\` is the caller's own vector, and every swap changes it directly.`,
        `
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    void reverseString(vector<char>& s) {    // & lets us change the caller's vector itself
        int left = 0;
        int right = (int)s.size() - 1;       // (int) first, so an empty s gives -1, not a huge number
        while (left < right) {
            swap(s[left], s[right]);         // swap, from <utility>, exchanges the two characters
            left++;
            right--;
        }
    }
};
`,
        `**Walk-through** with \`["h", "e", "y"]\`:

1. \`left = 0\`, \`right = 2\`: swap 'h' and 'y'. The array is now \`["y", "e", "h"]\`.
2. \`left = 1\`, \`right = 1\`: \`left < right\` is false, so the loop stops. The middle 'e' stays where it is, which is right, because the middle of an odd-length array has no partner to trade with.

So what about an even length, such as \`["a", "b"]\`? One swap happens. Then \`left = 1\` and \`right = 0\`, so the indexes have crossed, and the loop stops.`,
      ),
      complexity: 'O(n) time: each pair is swapped once; O(1) memory: two indexes.',
    },
    {
      title: 'Valid Palindrome',
      url: 'https://leetcode.com/problems/valid-palindrome/',
      level: 'easy',
      prompt: `A **palindrome** reads the same forwards and backwards. Decide whether a sentence is one, once you ignore upper and lower case and drop every character that isn't a letter or a digit. "Was it a car or a cat I saw?" gives true, and "race a car" gives false.`,
      hint: `Use two indexes, one from each end, and don't build a cleaned copy. Before each comparison, each index must skip the characters that don't count. And the two indexes must never cross.`,
      solution: solution(
        `**Plan.** The easy approach builds a cleaned, lowercase copy of the sentence and checks that. It works, but the copy costs O(n) extra memory. Two indexes can do the same check with no copy at all.

Put \`left\` at the start and \`right\` at the end. Then repeat these steps while \`left < right\`:

1. Move \`left\` forward past any character that isn't a letter or a digit. Move \`right\` backward the same way. Both moves stop early if \`left\` reaches \`right\`.
2. Compare the two characters in lowercase. If they differ, return false.
3. Otherwise, step both indexes inward.

If the indexes meet without a mismatch, every pair matched, so return true.

Two functions from the \`<cctype>\` header do the character work. \`isalnum\` returns a nonzero number, which counts as true, for a letter or a digit, and 0 otherwise. So use it directly as a condition, as the code does, and never compare it with \`== true\`. \`tolower\` gives you a letter in lowercase.

Here's the catch with both of them. With g++ on a PC, \`char\` is a signed type, which means it can hold negative numbers. English letters, digits and punctuation all have positive codes. But a letter like the Vietnamese "ạ" is stored as several bytes, and in a signed \`char\` those bytes come out negative. Passing a negative value to these functions is undefined behavior. The cast \`(unsigned char)s[i]\` reads the same byte as a value that can't be negative, so always pass that instead of plain \`s[i]\`.`,
        `
#include <cctype>
#include <string>
using namespace std;

class Solution {
public:
    bool isPalindrome(string s) {
        int left = 0;
        int right = (int)s.size() - 1;
        while (left < right) {
            while (left < right && !isalnum((unsigned char)s[left])) left++;    // skip what does not count
            while (left < right && !isalnum((unsigned char)s[right])) right--;
            if (tolower((unsigned char)s[left]) != tolower((unsigned char)s[right])) return false;
            left++;
            right--;
        }
        return true;
    }
};
`,
        `**Walk-through** with "race a car". The indexes run from 0 to 9, and the spaces sit at 4 and 6:

| left | right | compared | result |
|---|---|---|---|
| 0 | 9 | r, r | match |
| 1 | 8 | a, a | match |
| 2 | 7 | c, c | match |
| 3 | 6, a space, so \`right\` skips to 5 | e, a | mismatch: return false |

So what happened in the last row? \`right\` landed on index 6, a space, so it skipped one step to 5. That put 'e' against 'a'. They don't match, so the function returns false.

Notice that the function stops at the first mismatch. The space at index 4 is never even looked at.`,
      ),
      complexity: 'O(n) time: the two indexes move at most n steps in total; O(1) memory: two indexes and no cleaned copy.',
    },
    {
      title: 'Best Time to Buy and Sell Stock',
      url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
      level: 'easy',
      prompt: `Given a stock's price for each day, pick one day to buy and a later day to sell so that the profit is as large as possible, and return that profit. If no sale makes money, return 0. For \`[7, 1, 5, 3, 6, 4]\`, the answer is 5: buy at 1, sell at 6.`,
      hint: `Think of a window that runs from a buy day \`left\` to a sell day \`right\`. Suppose the price at \`right\` is lower than the price at \`left\`. Is there any reason to keep the old buy day?`,
      solution: solution(
        `**Plan.** Treat it as a sliding window, with one difference from the lesson's template. \`left\` is the buy day, \`right\` is the sell day, and \`right\` moves forward one day at every step. But \`left\` never shrinks the window one step at a time with a \`while\` loop. When it moves, it jumps straight to \`right\`.

So when should \`left\` move? Suppose the price at \`right\` is lower than the price at \`left\`. Then \`right\` is a better buy day for every sale that comes later. It has the same future days to sell on, and it costs less to buy. Keeping the old buy day can never win, so \`left\` jumps to \`right\`.

Otherwise, the window holds a real trade. Work out its profit, and record it if it's the best so far.

Notice what this does to \`left\` over time. It only ever moves to a cheaper day. So at every step, \`left\` marks the cheapest day so far.`,
        `
#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int left = 0;                                      // buy day: the cheapest day so far
        int best = 0;                                      // not trading at all gives profit 0
        for (int right = 1; right < (int)prices.size(); right++) {   // right: the sell day
            if (prices[right] < prices[left]) {
                left = right;                              // a cheaper buy day: restart the window here
            } else {
                best = max(best, prices[right] - prices[left]);
            }
        }
        return best;
    }
};
`,
        `**Walk-through** with \`[7, 1, 5, 3, 6, 4]\`. Each row is one step of \`right\`:

| right | price | buy price (at left) | profit | best |
|---|---|---|---|---|
| 1 | 1 | 7 | lower, so \`left\` = 1 | 0 |
| 2 | 5 | 1 | 4 | 4 |
| 3 | 3 | 1 | 2 | 4 |
| 4 | 6 | 1 | 5 | 5 |
| 5 | 4 | 1 | 3 | 5 |

The function returns 5. Look at the first row. The price on day 1 is 1, cheaper than the 7 on day 0, so the window restarts there. Every later profit is measured from that buy price of 1.

So what about prices that only fall, such as \`[7, 6, 4]\`? Every day is cheaper than the one before, so \`left\` keeps moving and no trade is ever recorded. \`best\` stays 0, which is the right answer.`,
      ),
      complexity: 'O(n) time: one pass; O(1) memory: two indexes and the best profit.',
    },
    {
      title: 'Longest Substring Without Repeating Characters',
      url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
      level: 'medium',
      prompt: `Return the length of the longest stretch of neighboring characters in a string where no character appears twice. For "abcabcbb", the answer is 3, from "abc". For "bbbbb", it's 1.`,
      hint: `Grow a window one character at a time on the right. When the newest character is already inside the window, which side has to move? And how far?`,
      solution: solution(
        `**Plan.** This is the same problem as the lesson's worked example, in the layout LeetCode expects, so the code follows the sliding-window template almost line for line. If you got stuck, reread that worked example, then try this one again without looking.

The window is \`[left, right]\`, and the rule it must keep is "no character appears twice". To check that rule quickly, count the characters inside the window with an \`unordered_map<char, int>\`.

Each step then works like this:

1. Expand: add \`s[right]\` to the window, and add 1 to its count.
2. If that character now appears twice, the rule is broken. Shrink from the left, removing one character at a time, until it appears only once.
3. The window has no repeats again, so record its length if it's the longest so far.

Why do you only check the newest character? Before this step, the window had no repeats. So the only character that can appear twice now is the one you just added.`,
        `
#include <algorithm>
#include <string>
#include <unordered_map>
using namespace std;

class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        unordered_map<char, int> count;       // how often each character appears in the window
        int left = 0, best = 0;
        for (int right = 0; right < (int)s.size(); right++) {
            char c = s[right];
            count[c]++;                       // expand: take s[right] into the window
            while (count[c] > 1) {            // c is repeated now: shrink from the left
                count[s[left]]--;
                left++;
            }
            best = max(best, right - left + 1);   // [left, right] has no repeats
        }
        return best;
    }
};
`,
        `**Walk-through** with "abba". It's a good test, because the second 'a' arrives after the first one has already been pushed out of the window:

| right | char | shrink steps | window | best |
|---|---|---|---|---|
| 0 | a | none | "a" | 1 |
| 1 | b | none | "ab" | 2 |
| 2 | b | remove a, then b; \`left\` = 2 | "b" | 2 |
| 3 | a | none (the first a already left) | "ba" | 2 |

Look at the third row. The second 'b' makes the window "abb", so it has to shrink. Removing 'a' isn't enough, because 'b' still appears twice. Removing the first 'b' fixes it, and \`left\` ends at 2.

Then in the last row, the new 'a' joins the window "b". The first 'a' already left in the row before, so its count is back to 0, and nothing repeats.

The function returns 2. And the empty string returns 0, because the loop never runs.`,
      ),
      complexity: 'O(n) time: each character enters the window once and leaves at most once; O(min(n, alphabet size)) memory: one map entry per distinct character.',
    },
    {
      title: '3Sum',
      url: 'https://leetcode.com/problems/3sum/',
      level: 'medium',
      prompt: `Find every distinct triple of values that adds up to 0, where the three values come from three different positions. No triple may appear twice in the answer, and the order doesn't matter. For \`[-1, 0, 1, 2, -1, -4]\`, the answer is \`[[-1, -1, 2], [-1, 0, 1]]\`.`,
      hint: `Pick the first value of a triple and hold it still. What's left is a search for a pair with a known sum. Which pair search from this lesson needs sorted input? And after sorting, equal values sit side by side. How can that help you avoid reporting the same triple twice?`,
      solution: solution(
        `**Plan.** Three nested loops would try every triple, but that's O(n³), and they would report the same triple more than once whenever a value repeats. So let's break the problem down instead.

Pick the first value, \`nums[i]\`, and hold it still. Then the other two must add up to \`-nums[i]\`. That's a pair search with a known sum, and the lesson's two-pointer search solves it in one pass, as long as the array is sorted. Sorting helps with the repeats too, because equal values end up next to each other.

So the plan has three parts:

1. Sort the array.
2. For each index \`i\`, run the pair search on \`[i + 1, n - 1]\`, looking for a sum of \`-nums[i]\`. Put \`left\` at the start of that range and \`right\` at the end. If the sum is too small, move \`left\` up. If it's too large, move \`right\` down.
3. Skip repeats. After a match, record it and move both pointers inward. Then keep moving \`left\` past values equal to the one you just used. Also skip \`i\` itself when \`nums[i]\` equals \`nums[i - 1]\`, because that first value was already tried.

Why is there no skip for \`right\`? It isn't needed. After a match, \`left\` moves on to a bigger value. With that bigger value, a repeat of the old \`right\` value makes the sum too large, so the ordinary \`right--\` step walks past it.

This one takes most people a few tries. The pair search is the easy part. The skipping is where the bugs hide.`,
        `
#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        sort(nums.begin(), nums.end());                    // equal values become neighbors
        int n = nums.size();
        vector<vector<int>> answer;
        for (int i = 0; i + 2 < n; i++) {                  // i + 2 < n is safe even when n < 3
            if (i > 0 && nums[i] == nums[i - 1]) continue; // same first value as before: skip it
            int left = i + 1, right = n - 1;
            while (left < right) {
                int sum = nums[i] + nums[left] + nums[right];
                if (sum < 0) {
                    left++;                                // too small: drop the smallest
                } else if (sum > 0) {
                    right--;                               // too large: drop the largest
                } else {
                    answer.push_back({nums[i], nums[left], nums[right]});
                    left++;
                    right--;
                    while (left < right && nums[left] == nums[left - 1]) left++;  // skip a repeated middle value
                }
            }
        }
        return answer;
    }
};
`,
        `**Walk-through** with \`[-1, 0, 1, 2, -1, -4]\`. After sorting, it's \`[-4, -1, -1, 0, 1, 2]\`:

1. \`i = 0\` (-4): the pair would need to sum to 4, but the largest pair is 1 + 2 = 3. Every sum is too small, so \`left\` moves up until it meets \`right\`, with no triple.
2. \`i = 1\` (-1): -1 + -1 + 2 = 0, so record \`[-1, -1, 2]\`. Both pointers move inward, to 0 and 1, and -1 + 0 + 1 = 0, so record \`[-1, 0, 1]\`. Then the pointers cross.
3. \`i = 2\` (-1): this equals \`nums[1]\`, so skip it. What would happen without the skip? The search would run on 0, 1 and 2, looking for a pair that sums to 1. It would find 0 + 1 and record \`[-1, 0, 1]\` a second time. It can't rebuild \`[-1, -1, 2]\`, because the other -1 now sits to the left of \`i\`, outside the search range.
4. \`i = 3\` (0): 0 + 1 + 2 = 3 is too large. After \`right--\`, the pointers meet.

The answer is \`[[-1, -1, 2], [-1, 0, 1]]\`.

Notice step 3. Skipping a repeated first value is what keeps duplicate triples out of the answer. The \`left\` skip inside the loop does the same job for the middle value.`,
      ),
      complexity: 'O(n²) time: sorting is O(n log n), then each choice of first value runs one O(n) pair search; O(log n) extra memory besides the answer: only the bookkeeping `sort` uses internally.',
    },
  ],
};
