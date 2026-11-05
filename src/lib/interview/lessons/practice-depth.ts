import type { PracticeSet } from '../lesson-types';

/** LeetCode's node definitions, shown as comments at the top of each list or tree solution. */
const LIST_NODE = `/**
 * LeetCode defines the node for you:
 * struct ListNode {
 *     int val;
 *     ListNode* next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode* next) : val(x), next(next) {}
 * };
 */`;

const TREE_NODE = `/**
 * LeetCode defines the node for you:
 * struct TreeNode {
 *     int val;
 *     TreeNode* left;
 *     TreeNode* right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode* left, TreeNode* right) : val(x), left(left), right(right) {}
 * };
 */`;

/** Practice for the coding lessons in the depth phase. Filled per lesson id. */
export const depthPractice: PracticeSet = {
  'coding-stack': [
    {
      title: 'Remove All Adjacent Duplicates In String',
      url: 'https://leetcode.com/problems/remove-all-adjacent-duplicates-in-string/',
      level: 'warm-up',
      prompt: `You get a string. Whenever two equal letters stand side by side, delete both, and keep going until no such pair is left. Return what remains. For example, \`"xyyxz"\` becomes \`"z"\`. Removing \`yy\` brings the two \`x\`s together, so they go too.`,
      hint: `When a new letter arrives, only one of the letters you've kept so far can pair with it: the last one. So which container lets you look at, and remove, the item you added most recently?`,
      solution: `**Plan.** Why a stack? A new letter can only cancel the letter right before it, and that's always the most recent letter you kept. A stack gives you exactly that, because the item added last is the one on top.

You don't need a separate \`stack<char>\` here. Build the answer in a plain \`string\` and treat its last character as the top. For each letter, compare it with the top. If they're equal, the two cancel, so pop the top. If not, push the letter.

Here's the nice part. When a pair disappears, the letter before it becomes the top again. So if that letter matches the next letter to arrive, the stack catches the new pair on its own, with no second pass over the string.

\`\`\`cpp
class Solution {
public:
    string removeDuplicates(string s) {
        string result;                            // used as a stack: its last character is the top
        for (char c : s) {
            if (!result.empty() && result.back() == c) {
                result.pop_back();                // c cancels the letter on top
            } else {
                result.push_back(c);              // no partner: c waits on the stack
            }
        }
        return result;
    }
};
\`\`\`

\`result.back()\` reads the last character, and \`result.pop_back()\` removes it. They do the same jobs as \`top()\` and \`pop()\` on a \`stack<char>\`.

Notice that the \`empty()\` check comes first. Calling \`back()\` on an empty string is undefined behavior, so the program might crash or quietly read garbage. So why is the order safe? \`&&\` stops at the first part that is false. When the string is empty, \`!result.empty()\` is false, and \`back()\` never runs.

**Walk-through** on \`"xyyxz"\`. Let's follow \`result\` one letter at a time:

| letter | result before | what happens | result after |
|---|---|---|---|
| \`x\` | \`""\` | empty, so push | \`"x"\` |
| \`y\` | \`"x"\` | the top is \`x\`, not \`y\`: push | \`"xy"\` |
| \`y\` | \`"xy"\` | the top is \`y\`: pop | \`"x"\` |
| \`x\` | \`"x"\` | the top is \`x\`: pop | \`""\` |
| \`z\` | \`""\` | empty, so push | \`"z"\` |

The function returns \`"z"\`. Look at the fourth row. The second \`x\` met its partner only because the \`yy\` pair had already vanished, which left the first \`x\` on top. The stack handled that without rescanning anything.`,
      complexity: 'O(n) time: each letter is pushed once and popped at most once; O(n) memory: the result string can hold every letter',
    },
    {
      title: 'Valid Parentheses',
      url: 'https://leetcode.com/problems/valid-parentheses/',
      level: 'easy',
      prompt: `The lesson worked this one, so close the lesson and write it from memory. You get a string made only of \`( ) [ ] { }\`. Return true when every opening bracket is closed by a bracket of the same type, in the right order. \`"[()]"\` gives true, and \`"[(])"\` gives false.`,
      hint: `Openers wait on a stack. When a closer arrives, it has to match one particular waiting opener. Which one? Then think about two bad endings: a closer arrives with nothing waiting, or openers are still waiting when the string ends.`,
      solution: `**Plan.** Think about how you'd check \`"[()]"\` by eye. The \`(\` opened last, so it has to close first. That "last opened, first closed" rule is exactly how a stack behaves.

So every opening bracket goes on the stack and waits for its partner. When a closing bracket arrives, it must match the most recent opener that is still waiting, which is the one on top. Pop it and compare the types.

Three things make the string invalid:

1. A closer arrives while the stack is empty, so there's nothing for it to close.
2. A closer finds the wrong type on top.
3. The string ends while openers are still waiting.

The first two return false right away. The third is the final check: the string is valid only if the stack is empty at the end.

\`\`\`cpp
class Solution {
public:
    bool isValid(string s) {
        stack<char> st;                           // opening brackets still waiting for a partner
        for (char c : s) {
            if (c == '(' || c == '[' || c == '{') {
                st.push(c);
            } else {
                if (st.empty()) return false;     // a closer with nothing open
                char open = st.top();             // read the top first: pop() returns nothing
                st.pop();
                if (c == ')' && open != '(') return false;
                if (c == ']' && open != '[') return false;
                if (c == '}' && open != '{') return false;
            }
        }
        return st.empty();                        // leftover openers were never closed
    }
};
\`\`\`

**Walk-through** on \`"[(])"\`, the false case:

| character | stack before (bottom → top) | what happens | stack after |
|---|---|---|---|
| \`[\` | empty | opener: push | \`[\` |
| \`(\` | \`[\` | opener: push | \`[ (\` |
| \`]\` | \`[ (\` | pop \`(\`, which does not match \`]\` | return false |

So what happens at the third character? The \`]\` pops the \`(\`, sees that the types don't match, and returns false. The fourth character is never read.

Now run \`"[()]"\` in your head. The third character pops \`(\`, a match. The fourth pops \`[\`, another match. The stack ends empty, so the function returns true.`,
      complexity: 'O(n) time: each character is pushed or popped at most once; O(n) memory: a string of only openers fills the stack',
    },
    {
      title: 'Min Stack',
      url: 'https://leetcode.com/problems/min-stack/',
      level: 'easy',
      prompt: `Write a stack class with \`push\`, \`pop\`, \`top\` and \`getMin\`, where every call runs in O(1) time. That means the work per call doesn't grow with the number of values the stack holds. After push 5, push 2, push 7, \`getMin()\` returns 2. After two pops, it returns 5.`,
      hint: `A single \`currentMin\` variable breaks as soon as the minimum is popped. Why? The variable still holds the value that just left, and nothing recorded what the minimum was before that value arrived. Finding it again means searching the whole stack. So what could each level of the stack remember about everything below it?`,
      solution: `**Plan.** The hard call is \`getMin\` right after a \`pop\`. If the minimum just left, where do you find the next one without searching?

The trick is to let every level remember the answer for itself. A **pair** holds two values together. You store one on each level. The first value is the one you pushed, and the second is the smallest value at that level or anywhere below it.

Now every call only looks at the top:

- \`push\` compares the new value with the minimum stored on the current top, and stores the smaller of the two.
- \`getMin\` reads the minimum from the top pair.
- \`pop\` removes the top pair. The pair below it already holds the right minimum for the shorter stack, so nothing needs recomputing.

A \`vector\` serves as the stack, using \`push_back\`, \`back\` and \`pop_back\`.

This time LeetCode asks for a whole class instead of one function inside \`Solution\`. \`MinStack() {}\` is its constructor, and it has nothing to do, because the vector starts empty.

\`\`\`cpp
class MinStack {
private:
    // One pair per level: .first is the value, .second the smallest value at this level or below.
    vector<pair<int, int>> levels;

public:
    MinStack() {}

    void push(int val) {
        int smallest = val;
        if (!levels.empty() && levels.back().second < smallest) {
            smallest = levels.back().second;      // an older value is still smaller
        }
        levels.push_back({val, smallest});        // {a, b} builds a pair
    }

    void pop() {
        levels.pop_back();                        // the pair below already knows its own minimum
    }

    int top() {
        return levels.back().first;
    }

    int getMin() {
        return levels.back().second;
    }
};
\`\`\`

So why are there no \`empty()\` checks? LeetCode promises that \`pop\`, \`top\` and \`getMin\` are only called when the stack holds something. In an interview, say that assumption out loud.

The lesson also mentions a two-stack version. One stack holds every value. A second stack, the **min stack**, gets a value only when that value is a new minimum, so its top is always the current minimum. When \`pop\` removes a value equal to the min stack's top, it pops the min stack too.

Here's the catch. A value equal to the current minimum must also go on the min stack, so its push test is \`<=\`, not \`<\`. With \`<\`, pushing 2 twice puts only one 2 on the min stack. The first pop of a 2 then removes it, and the min stack forgets that another 2 is still on the main stack.

**Walk-through** on the calls from the prompt:

| call | levels after, as (value, min), bottom → top | returns |
|---|---|---|
| \`push(5)\` | (5, 5) | |
| \`push(2)\` | (5, 5) (2, 2) | |
| \`push(7)\` | (5, 5) (2, 2) (7, 2) | |
| \`getMin()\` | unchanged | 2 |
| \`pop()\` | (5, 5) (2, 2) | |
| \`pop()\` | (5, 5) | |
| \`getMin()\` | unchanged | 5 |

Notice the third row. The 7 stores 2 as its minimum, because the 2 below it is smaller. So after both the 7 and the 2 are popped, which pair is on top? It's (5, 5), and \`getMin\` reads 5 from it straight away, without any search.`,
      complexity: 'O(1) time per call: each one touches only the back of the vector; O(n) memory: one pair per value on the stack',
    },
    {
      title: 'Daily Temperatures',
      url: 'https://leetcode.com/problems/daily-temperatures/',
      level: 'medium',
      prompt: `You get a list of daily temperatures. For each day, return how many days you have to wait for a strictly warmer one. Strictly warmer means higher, not equal. If no warmer day ever comes, that day's answer is 0. For \`[30, 40, 35, 50]\` the answer is \`[1, 2, 1, 0]\`.`,
      hint: `Keep the days that are still waiting for a warmer day on a stack, stored as indexes. When today is warmer than the day on top, what has that day just found? And could the day below it have found the same thing?`,
      solution: `**Plan.** The obvious way scans forward from each day until it finds a warmer one. That works, but it's O(n²), which is too slow for long inputs. The lesson's monotonic stack template does it in one pass.

Here's the idea. The stack holds the indexes of days that are still waiting for a warmer day. Their temperatures never increase from bottom to top. Why? Before a day is pushed, every colder day on top of the stack is popped, so whatever sits below it is at least as warm.

For each new day \`i\`:

1. Pop every waiting day that is colder than today. Today is the first warmer day for each of them. Why the first? If an earlier day had been warmer, it would already have popped them. So each popped day's answer is today's index minus its own, \`i - day\` in the code below.
2. Push today. Now it waits for its own warmer day.

Days still on the stack at the end never found a warmer day, so they keep the default 0. And use \`>\`, not \`>=\`, in the comparison, because an equal temperature is not warmer.

\`\`\`cpp
class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temperatures) {
        int n = temperatures.size();
        vector<int> answer(n, 0);                 // n zeros: 0 means "no warmer day found"
        stack<int> waiting;                       // indexes of days still waiting for a warmer day
        for (int i = 0; i < n; i++) {
            // Today is warmer than the day on top, so that day's wait is over.
            while (!waiting.empty() && temperatures[i] > temperatures[waiting.top()]) {
                int day = waiting.top();
                waiting.pop();
                answer[day] = i - day;            // how many days it waited
            }
            waiting.push(i);                      // today waits for its own warmer day
        }
        return answer;
    }
};
\`\`\`

**Walk-through** on \`[30, 40, 35, 50]\`. The stack shows indexes, bottom → top.

| i | temperature | what happens | stack after |
|---|---|---|---|
| 0 | 30 | nothing to pop; push 0 | 0 |
| 1 | 40 | 40 > 30: pop 0, answer[0] = 1 - 0 = 1; push 1 | 1 |
| 2 | 35 | 35 is not > 40; push 2 | 1 2 |
| 3 | 50 | 50 > 35: pop 2, answer[2] = 1; 50 > 40: pop 1, answer[1] = 2; push 3 | 3 |

Index 3 is still waiting at the end, so answer[3] stays 0, and the result is \`[1, 2, 1, 0]\`.

Now look at day 1, the 40. It stayed on the stack under day 2, because 35 isn't warmer than 40. It only left when day 3 brought 50, which is warmer than both. That's the whole pattern: a day waits until something beats it, and one warm day can settle several waiting days at once.`,
      complexity: 'O(n) time: each index is pushed once and popped at most once; O(n) memory: the stack and the answer, for example when temperatures only fall',
    },
    {
      title: 'Evaluate Reverse Polish Notation',
      url: 'https://leetcode.com/problems/evaluate-reverse-polish-notation/',
      level: 'medium',
      prompt: `**Optional stretch.** In **Reverse Polish notation**, also called postfix order, each operator comes after the two numbers it works on. Those two numbers are the operator's **operands**. You get such an expression as a list of strings, each holding one number or one operator, and you return its value. Division drops the fraction, rounding toward zero. \`["4", "2", "-", "3", "*"]\` means \`(4 - 2) * 3\`, so the answer is 6.`,
      hint: `Numbers wait on a stack until an operator needs them. An operator uses the two most recent numbers. For \`-\` and \`/\` the order matters, so which of the two is the left operand?`,
      solution: `**Plan.** Why a stack? An operator always needs the two numbers that arrived most recently and haven't been used yet. "Most recent first" is what a stack gives you.

A **token** is one piece of the expression: a single number or a single operator. Each string in \`tokens\` is one token. Read them from left to right:

1. A number goes onto the stack, where it waits.
2. An operator pops the two most recent numbers, applies itself, and pushes the result. That way, a later operator can use the result like any other number.

When the tokens run out, the stack holds one number, and that's the answer.

Here's the catch. The number you pop first was pushed last, so it's the right operand. For \`["7", "2", "-"]\` you compute \`7 - 2\`, not \`2 - 7\`. If you get the order backwards, \`+\` and \`*\` still give the right answer, so the bug hides until a test uses \`-\` or \`/\`.

One more trap. Decide whether a token is an operator by comparing the whole token. Checking only its first character fails on \`"-11"\`, which starts with a minus sign but is a number.

\`\`\`cpp
class Solution {
public:
    int evalRPN(vector<string>& tokens) {
        stack<int> nums;                          // numbers waiting for an operator
        for (const string& t : tokens) {          // const string& reads each token without copying it
            if (t == "+" || t == "-" || t == "*" || t == "/") {
                int right = nums.top();           // pushed last, so it is the right operand
                nums.pop();
                int left = nums.top();
                nums.pop();
                if (t == "+") nums.push(left + right);
                else if (t == "-") nums.push(left - right);
                else if (t == "*") nums.push(left * right);
                else nums.push(left / right);     // int division rounds toward zero: 7 / -2 is -3
            } else {
                nums.push(stoi(t));               // stoi turns the text "-11" into the int -11
            }
        }
        return nums.top();
    }
};
\`\`\`

The code doesn't check for a broken expression, a division by zero, or a result too big for an \`int\`. That's because LeetCode promises none of those happen. In an interview, ask about them before you rely on those promises.

**Walk-through** on \`["4", "2", "-", "3", "*"]\`:

| token | what happens | stack after (bottom → top) |
|---|---|---|
| \`"4"\` | number: push | 4 |
| \`"2"\` | number: push | 4 2 |
| \`"-"\` | right = 2, left = 4, push \`4 - 2\` | 2 |
| \`"3"\` | number: push | 2 3 |
| \`"*"\` | right = 3, left = 2, push \`2 * 3\` | 6 |

Notice the third row. The \`-\` pops 2 first, so 2 is the right operand and 4 is the left one: \`4 - 2\`. At the end the stack holds only 6, and the function returns it.`,
      complexity: 'O(n) time: one push, or two pops and a push, per token; O(n) memory: the stack of numbers',
    },
  ],

  'coding-lists': [
    {
      title: 'Middle of the Linked List',
      url: 'https://leetcode.com/problems/middle-of-the-linked-list/',
      level: 'warm-up',
      prompt: `Return the middle node of a linked list that has at least one node. When the length is even there are two middle nodes, and you return the second one. For \`1 → 2 → 3 → 4\`, you return the node holding 3.`,
      hint: `Send two pointers out from the head, one moving twice as fast as the other. When the fast one runs out of list, where is the slow one?`,
      solution: `**Plan.** You could count the nodes first, then walk again to the middle. That's two passes. The lesson's fast and slow pointers find it in one.

Both pointers start at the head. Each loop step moves \`slow\` one node and \`fast\` two. So by the time \`fast\` can't take two more steps, \`slow\` has covered half the distance, which puts it in the middle.

Watch the order of the two checks in the loop condition. \`fast != nullptr\` comes before \`fast->next != nullptr\`. Since \`&&\` stops at the first false part, \`fast->next\` is only read when \`fast\` points to a real node.

\`\`\`cpp
${LIST_NODE}

class Solution {
public:
    ListNode* middleNode(ListNode* head) {
        ListNode* slow = head;
        ListNode* fast = head;
        while (fast != nullptr && fast->next != nullptr) {   // check fast first, then fast->next
            slow = slow->next;                    // one step
            fast = fast->next->next;              // two steps
        }
        return slow;
    }
};
\`\`\`

**Walk-through** on \`1 → 2 → 3 → 4\`:

\`\`\`text
start    1 → 2 → 3 → 4 → null    slow on 1, fast on 1
step 1   1 → 2 → 3 → 4 → null    slow on 2, fast on 3
step 2   1 → 2 → 3 → 4 → null    slow on 3, fast on null (3 → 4 → null)
\`\`\`

After step 2, \`fast\` is null, so the loop stops. The function returns the node holding 3, the second of the two middles, just as the problem asks.

So what happens with an odd length? With 5 nodes, \`fast\` stops on node 5. Its \`next\` is null, so the loop ends while \`slow\` is on node 3, the true middle. Notice that the list itself never changes. Only the two pointers move.`,
      complexity: 'O(n) time: `fast` walks the list once; O(1) memory: two pointers',
    },
    {
      title: 'Reverse Linked List',
      url: 'https://leetcode.com/problems/reverse-linked-list/',
      level: 'easy',
      prompt: `The lesson worked this one, so close the lesson and write it from memory. Reverse a singly linked list in place and return the new head. A **singly linked list** is one where each node points only to the next node, never back. **In place** means you rewire the nodes you already have instead of building new ones. \`1 → 2 → 3\` becomes \`3 → 2 → 1\`, and an empty list stays empty.`,
      hint: `Keep two main pointers. \`prev\` is the part already reversed, and \`curr\` is the first node not yet reversed. Before you point \`curr\` backwards, what do you need to save?`,
      solution: `**Plan.** Reversing a list doesn't move any values. You walk the list once and turn each \`next\` pointer around, so it points to the node before it instead of the node after it.

You track two pointers, plus a temporary \`next\` that each step saves. \`prev\` is the head of the part already reversed, and it starts empty. \`curr\` is the first node still to reverse. Each step does four things, in this order:

1. Save \`curr->next\`, the rest of the list.
2. Point \`curr\` back at \`prev\`.
3. Move \`prev\` forward to \`curr\`.
4. Move \`curr\` forward to the saved rest.

When \`curr\` is null, every node has been turned around, and \`prev\` is the new head.

Why save first? Step 2 of the plan overwrites \`curr->next\`. After that, the only way to reach the rest of the list is the copy you saved.

\`\`\`cpp
${LIST_NODE}

class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;                 // reversed part, empty at the start
        ListNode* curr = head;                    // part still to reverse
        while (curr != nullptr) {
            ListNode* next = curr->next;          // 1. save the rest of the list
            curr->next = prev;                    // 2. point curr backwards
            prev = curr;                          // 3. the reversed part grows by one node
            curr = next;                          // 4. continue with the saved rest
        }
        return prev;                              // prev is the new head
    }
};
\`\`\`

**Walk-through** on \`1 → 2 → 3\`. The arrows are the \`next\` pointers after each step.

\`\`\`text
start   prev = null, curr = 1      reversed: (empty)            rest: 1 → 2 → 3 → null
step 1  save 2; set 1 → null       reversed: 1 → null           rest: 2 → 3 → null
        prev = 1, curr = 2
step 2  save 3; set 2 → 1          reversed: 2 → 1 → null       rest: 3 → null
        prev = 2, curr = 3
step 3  save null; set 3 → 2       reversed: 3 → 2 → 1 → null   rest: (empty)
        prev = 3, curr = null
\`\`\`

\`curr\` is null, so the loop ends and returns \`prev\`, the node holding 3.

So what if the save came after \`curr->next = prev\`? On the first pass through the loop (step 1 of the walk-through), \`curr->next\` would already be null by then, so you'd save null. The loop would end right there, and nodes 2 and 3 would be lost. This bug is easy to write, so trace it once by hand.`,
      complexity: 'O(n) time: one pass with constant work per node; O(1) memory: three pointers',
    },
    {
      title: 'Merge Two Sorted Lists',
      url: 'https://leetcode.com/problems/merge-two-sorted-lists/',
      level: 'easy',
      prompt: `Two linked lists are each sorted from small to large. Splice their nodes together into one sorted list and return its head. To **splice** them means to relink the nodes you already have, not to copy them. \`1 → 4\` and \`2 → 3 → 5\` give \`1 → 2 → 3 → 4 → 5\`.`,
      hint: `You don't know which list supplies the first node, so start from a dummy node. At each step, only the two front nodes can come next. What do you do when one list runs out?`,
      solution: `**Plan.** Which node comes first in the merged list? You can't know until you compare the two heads. So start from a dummy node. Remember that a dummy node is a fake node placed before the real head. With it, attaching the first real node works exactly like attaching any other.

Keep a pointer called \`tail\` on the last node of the merged list so far. Then:

1. While both lists have nodes, compare their front nodes. Attach the smaller one after \`tail\`, move past it in its own list, and move \`tail\` onto it.
2. When one list is empty, attach the rest of the other in one step.

Why is step 2 safe? The leftover list is already sorted. Its values are also at least as large as everything merged so far, because every smaller value was taken first.

Return \`dummy.next\`, because the dummy itself isn't part of the answer. Notice that no new nodes are created. Only \`next\` pointers change.

\`\`\`cpp
${LIST_NODE}

class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        ListNode dummy(0);                        // a fake node before the real head
        ListNode* tail = &dummy;                  // the last node of the merged list so far
        while (list1 != nullptr && list2 != nullptr) {
            if (list1->val <= list2->val) {
                tail->next = list1;               // attach the smaller front node
                list1 = list1->next;              // and move past it in its own list
            } else {
                tail->next = list2;
                list2 = list2->next;
            }
            tail = tail->next;                    // the merged list grew by one node
        }
        // One list is used up. The other is already sorted, so attach all of it.
        if (list1 != nullptr) {
            tail->next = list1;
        } else {
            tail->next = list2;
        }
        return dummy.next;
    }
};
\`\`\`

Look at how \`dummy\` is declared. It's a local \`ListNode\` itself, not a pointer, so \`&dummy\` gives its address, just like in the lesson's \`build\`.

But \`dummy\` disappears when the function returns. So is returning \`dummy.next\` safe? Yes. \`dummy.next\` points to a node from the input lists, and those nodes live on after the return. Returning \`&dummy\` would be the bug, because it hands out the address of a variable that's gone.

**Walk-through** on \`1 → 4\` and \`2 → 3 → 5\`:

\`\`\`text
merged after dummy      list1     list2        step
(empty)                 1 → 4     2 → 3 → 5
1                       4         2 → 3 → 5    1 <= 2: take 1 from list1
1 → 2                   4         3 → 5        4 > 2: take 2 from list2
1 → 2 → 3               4         5            4 > 3: take 3 from list2
1 → 2 → 3 → 4           null      5            4 <= 5: take 4 from list1
1 → 2 → 3 → 4 → 5                              list1 is empty: attach the rest of list2
\`\`\`

Notice the last row. When \`list1\` runs out, the 5 is attached with one pointer change, not a loop. The function returns \`dummy.next\`, the node holding 1.`,
      complexity: 'O(n + m) time, where n and m are the lengths of the two lists: each node is attached once; O(1) memory: the nodes are reused, and only the dummy and a few pointers are new',
    },
    {
      title: 'Linked List Cycle',
      url: 'https://leetcode.com/problems/linked-list-cycle/',
      level: 'easy',
      prompt: `A linked list has a **cycle** when following \`next\` from the head brings you back to a node you already passed, so the walk never ends. Return true if the list has a cycle, and false if it ends in null. In \`1 → 2 → 3 → 4\`, where node 4 points back to node 2, the answer is true.`,
      hint: `Use a slow pointer and a fast pointer. If there's no loop, what does the fast one reach? If there is one, can the fast one keep passing the slow one without ever landing on it?`,
      solution: `**Plan.** Why not just walk the list and wait for null? With a loop, null never comes, so the walk never ends. You need a way to notice that you're going in circles.

Use the fast and slow pointers from the middle-node problem, with the same loop condition. \`slow\` moves one node per step and \`fast\` moves two. There are two possible endings:

- If \`fast\` reaches null, the list has an end, so there's no cycle.
- If there's a cycle, both pointers end up circling inside it. Each step, \`fast\` gains one node on \`slow\`, so the gap between them shrinks by one until they stand on the same node.

That second point answers the hint. \`fast\` can't jump over \`slow\`, because the gap closes one node at a time and has to reach zero.

When you check whether they've met, compare the pointers themselves, not \`val\`. A pointer holds an address, so equal pointers mean the very same node. Two different nodes can hold equal values.

\`\`\`cpp
${LIST_NODE}

class Solution {
public:
    bool hasCycle(ListNode* head) {
        ListNode* slow = head;
        ListNode* fast = head;
        while (fast != nullptr && fast->next != nullptr) {
            slow = slow->next;                    // one step
            fast = fast->next->next;              // two steps
            if (slow == fast) return true;        // the same node (same address), not just an equal value
        }
        return false;                             // fast fell off the end: the list has no loop
    }
};
\`\`\`

**Walk-through** on \`1 → 2 → 3 → 4\`, with node 4 pointing back to node 2:

\`\`\`text
1 → 2 → 3 → 4
    ^       |
    +-------+      node 4's next is node 2

step     slow    fast
start    1       1
1        2       3        fast moved 1 → 2 → 3
2        3       2        fast moved 3 → 4 → 2
3        4       4        fast moved 2 → 3 → 4; slow == fast, return true
\`\`\`

Notice step 2. \`fast\` went from 3 through 4 and wrapped around to 2, so it is now one node behind \`slow\`, and one step later they land on node 4 together.

Without the back link, \`fast\` would move from 1 to 3 and then to null, and the function would return false.`,
      complexity: 'O(n) time: once both are in the loop, they meet before `slow` finishes one lap; O(1) memory: two pointers',
    },
    {
      title: 'Remove Nth Node From End of List',
      url: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/',
      level: 'medium',
      prompt: `**Optional stretch.** Remove the n-th node counted from the end of a linked list, and return the head of what's left. Try to do it in one pass. With \`1 → 2 → 3 → 4\` and n = 1 you remove the 4. With n = 4 you remove the head itself.`,
      hint: `Give one pointer a head start of n nodes. Then move both together until the leader reaches the last node. Where is the other one now? Also, a dummy node before the head means removing the first node needs no special case.`,
      solution: `**Plan.** Counting from the end is awkward in a list, because you can only walk forward. The two-pass way counts the length first, then walks again. To do it in one pass, keep a fixed gap between two pointers:

1. Put a dummy node in front of the head, and start two pointers, \`lead\` and \`trail\`, on it.
2. Move \`lead\` n nodes forward. That's its head start.
3. Move both one node at a time until \`lead\` is on the last node.

The gap between them stays n nodes the whole time. When \`lead\` is on the last node, it is 1st from the end. \`trail\` is n nodes behind it, so it is (n + 1)th from the end. That's the node just before the one to remove.

Now you unlink it. To **unlink** a node means to make the node before it skip over it. \`trail->next = trail->next->next\` does exactly that.

Return \`dummy.next\`, not \`head\`. Why? The head may be the node you just removed. LeetCode promises that n is between 1 and the length of the list, so the head start never runs off the end.

Notice that the removed node is only unlinked. It still sits in memory. As the lists lesson says, interview code may leave it allocated if you say so out loud. Production code would save its address and \`delete\` it after unlinking.

\`\`\`cpp
${LIST_NODE}

class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        ListNode dummy(0, head);                  // dummy.next is the real head
        ListNode* lead = &dummy;
        ListNode* trail = &dummy;
        for (int i = 0; i < n; i++) {
            lead = lead->next;                    // after the loop, lead is n nodes ahead of trail
        }
        while (lead->next != nullptr) {           // stop when lead is on the last node
            lead = lead->next;
            trail = trail->next;
        }
        trail->next = trail->next->next;          // trail is just before the node to remove: skip it
        return dummy.next;                        // not head: the head itself may have been removed
    }
};
\`\`\`

\`ListNode dummy(0, head)\` calls the two-argument constructor, so \`dummy.next\` is \`head\` from the start. You don't have to link it by hand.

**Walk-through** on \`1 → 2 → 3 → 4\` with n = 2, which removes the 3:

\`\`\`text
dummy → 1 → 2 → 3 → 4 → null
after the head start:   lead on 2,  trail on dummy
move both:              lead on 3,  trail on 1
move both:              lead on 4,  trail on 2     lead->next is null: stop
unlink:                 2 → 4,      so the list is dummy → 1 → 2 → 4 → null
\`\`\`

The function returns \`dummy.next\`, the node holding 1.

So what happens with n = 4, where the head itself goes? \`lead\` reaches node 4 during the head start, so the second loop never runs, and \`trail\` never leaves the dummy. The unlink then sets \`dummy.next\` to node 2, which becomes the new head. That's why the dummy is worth having: removing the head ran through the same line of code as every other case.`,
      complexity: 'O(L) time, where L is the length of the list: `lead` walks it once; O(1) memory: the dummy and two pointers',
    },
  ],

  'coding-trees': [
    {
      title: 'Invert Binary Tree',
      url: 'https://leetcode.com/problems/invert-binary-tree/',
      level: 'warm-up',
      prompt: `Mirror a binary tree and return its root. **Mirroring** a tree means that at every node, the left and right children trade places, all the way down. A root 1 with left child 2 and right child 3 becomes root 1 with left child 3 and right child 2.`,
      hint: `Use the DFS shape from the lesson: a \`nullptr\` base case, then work on the two subtrees. A **subtree** is one child together with everything below it. Suppose both subtrees were already mirrored. How would you build the mirrored tree from them?`,
      solution: `**Plan.** Let's describe the answer in terms of smaller answers. For a tree, the smaller pieces hang below the root. A node's **left subtree** is its left child together with everything below that child. Its **right subtree** is the same on the right side.

A mirrored tree is the same root, with the mirrored right subtree on its left and the mirrored left subtree on its right.

That description is already the lesson's DFS shape:

- The base case is an empty tree, which mirrors to itself.
- Otherwise, mirror both subtrees and attach them on swapped sides.

There's one trap. Save \`root->left\` before you overwrite it, for the same reason you save \`next\` when you reverse a linked list. Once you assign \`root->left\`, the old left subtree is lost unless you kept its address.

\`\`\`cpp
${TREE_NODE}

class Solution {
public:
    TreeNode* invertTree(TreeNode* root) {
        if (root == nullptr) return nullptr;      // base case: an empty tree mirrors to itself
        TreeNode* oldLeft = root->left;           // save it before overwriting root->left
        root->left = invertTree(root->right);     // the mirrored right subtree goes on the left
        root->right = invertTree(oldLeft);        // the mirrored left subtree goes on the right
        return root;
    }
};
\`\`\`

**Walk-through** on this tree:

\`\`\`text
      1                    1
     / \\                  / \\
    2   3       →        3   2
   / \\                      / \\
  4   5                    5   4
\`\`\`

Here \`invertTree(1)\` is short for the call on the node holding 1.

1. \`invertTree(1)\` saves \`oldLeft\` = 2 and calls \`invertTree(3)\`. Node 3 has two empty children, so it comes back unchanged and becomes the left child of 1.
2. \`invertTree(1)\` then calls \`invertTree(2)\`. That call saves 4, puts the mirrored 5 on its left and the mirrored 4 on its right, and returns 2.
3. Node 2 becomes the right child of 1, and \`invertTree(1)\` returns the root, 1.

Each node is visited once. Now notice how deep the calls go. While \`invertTree(4)\` runs, the calls for 1 and 2 are still waiting, so the longest chain of waiting calls is 1, 2, 4. That's the height of the tree, and it's why the memory cost depends on the height rather than on the number of nodes.`,
      complexity: 'O(n) time: each node is visited once; O(h) memory: the recursion stack, where h is the height of the tree',
    },
    {
      title: 'Maximum Depth of Binary Tree',
      url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
      level: 'easy',
      prompt: `Return the depth of a binary tree. The **depth** is the number of nodes on the longest path from the root down to a leaf. A root whose only child has one child of its own has depth 3. An empty tree has depth 0.`,
      hint: `Suppose someone told you the depths of the left and right subtrees. How would you get the depth of the whole tree? You only need to change the combine line of \`countNodes\`.`,
      solution: `**Plan.** Start with the easy case. An empty tree has depth 0.

Otherwise, every path starts at the root and then goes down one side. The longest path goes down whichever subtree is deeper. So the depth is 1 for the root, plus the larger of the two subtree depths.

That's the lesson's \`countNodes\` with a new combine line. \`countNodes\` adds the two sides together, because every node counts. \`maxDepth\` takes only the larger side, because a path can go down just one of them.

\`max\` comes from \`<algorithm>\`, which LeetCode includes for you. And if you'd rather go level by level, the lesson's \`countLevels\` gives the same answer with BFS.

\`\`\`cpp
${TREE_NODE}

class Solution {
public:
    int maxDepth(TreeNode* root) {
        if (root == nullptr) return 0;            // base case: an empty tree
        int left = maxDepth(root->left);          // depth of the left subtree
        int right = maxDepth(root->right);        // depth of the right subtree
        return max(left, right) + 1;              // the deeper side, plus this node
    }
};
\`\`\`

**Walk-through** on the lesson's tree:

\`\`\`text
    3
   / \\
  9   20
     /  \\
    15   7
\`\`\`

As in the last problem, \`maxDepth(9)\` is short for the call on the node holding 9.

1. \`maxDepth(9)\`: both children are empty, so it returns \`max(0, 0) + 1\` = 1.
2. \`maxDepth(15)\` and \`maxDepth(7)\` return 1 for the same reason, so \`maxDepth(20)\` returns \`max(1, 1) + 1\` = 2.
3. \`maxDepth(3)\` returns \`max(1, 2) + 1\` = 3, the number of nodes on the path 3 → 20 → 15.

Notice the order. The answers are built from the bottom up, because each call has to wait until both of its children have reported back.`,
      complexity: 'O(n) time: each node is visited once; O(h) memory: the recursion stack, which grows to n for a line-shaped tree',
    },
    {
      title: 'Binary Tree Level Order Traversal',
      url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
      level: 'medium',
      prompt: `Return the values of a binary tree level by level, as a list of lists. Inside each level, go from left to right. For root 1 with children 2 and 3, where 2 has a left child 4, the answer is \`[[1], [2, 3], [4]]\`. An empty tree gives \`[]\`.`,
      hint: `Start from \`countLevels\` in the lesson. At the moment a level starts, how many of the nodes in the queue belong to that level?`,
      solution: `**Plan.** BFS with a queue already visits nodes level by level. The only new problem is knowing where one level ends and the next one begins.

Here's the key fact. When a level starts, the queue holds exactly the nodes of that level and nothing else. So save \`q.size()\` at that moment, make one empty \`vector<int> level\`, and pop exactly that many nodes. For each one:

1. Add its value to \`level\`.
2. Push its children. They belong to the next level, so they wait in the queue behind the current ones.

After the inner loop, add \`level\` to the result.

One edge case: an empty tree. Return early with an empty result, \`[]\`. Without that line, \`q.push(root)\` would put \`nullptr\` into the queue, and the loop would then read \`node->val\` through it, which is undefined behavior. LeetCode expects \`[]\` here, never \`[[]]\`, which would be a list holding one empty level.

\`\`\`cpp
${TREE_NODE}

class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        vector<vector<int>> result;
        if (root == nullptr) return result;       // empty tree: [], never [[]]
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            int size = q.size();                  // nodes on this level, saved before pushing children
            vector<int> level;
            for (int i = 0; i < size; i++) {
                TreeNode* node = q.front();
                q.pop();
                level.push_back(node->val);
                if (node->left != nullptr) q.push(node->left);
                if (node->right != nullptr) q.push(node->right);
            }
            result.push_back(level);              // one whole level is done
        }
        return result;
    }
};
\`\`\`

**Walk-through** on the tree from the prompt:

\`\`\`text
      1
     / \\
    2   3
   /
  4
\`\`\`

| level | size saved | popped, in order | queue after the level | \`level\` |
|---|---|---|---|---|
| 1 | 1 | 1 | 2 3 | [1] |
| 2 | 2 | 2, then 3 | 4 | [2, 3] |
| 3 | 1 | 4 | empty | [4] |

The queue is empty, so the loop ends and the function returns \`[[1], [2, 3], [4]]\`.

So why does saving \`size\` matter? Look at level 2. Node 2 pushes 4 before node 3 is popped, so for a moment the queue holds a node from level 3. The saved \`size\` of 2 ends the inner loop before it reaches 4, which keeps 4 out of the level 2 list. If the loop checked \`q.size()\` directly instead, the count would change with every pop and push, and the levels would blur together.`,
      complexity: 'O(n) time: each node is pushed and popped once; O(n) memory: the queue holds up to one full level, about n/2 nodes, plus the result',
    },
    {
      title: 'Number of Islands',
      url: 'https://leetcode.com/problems/number-of-islands/',
      level: 'medium',
      prompt: `The lesson solved this one with recursion. Write it again, this time with BFS. The grid holds \`'1'\` for land and \`'0'\` for water. An **island** is a group of land cells joined up, down, left or right, and you return how many islands there are. The 2 × 2 grid with rows \`1 0\` and \`0 1\` has 2 islands, because diagonal cells aren't joined.`,
      hint: `Scan every cell. Land that no earlier search reached starts a new island, so explore all of it with a queue before you scan on. Should you mark a cell as visited when you push it, or when you pop it?`,
      solution: `**Plan.** Why rewrite something that already works? The lesson's recursive \`sink\` gives the right count, but on a 300 × 300 grid of land it nests 90,000 calls. Every waiting call takes space on the call stack, and the call stack is much smaller than the heap. A queue keeps the waiting cells in heap memory instead of on the call stack, so a big island can no longer overflow the call stack.

The BFS version works like this:

1. Scan the grid row by row.
2. When the scan finds a \`'1'\`, count a new island.
3. Explore that whole island with BFS, turning each of its land cells into \`'0'\`. Now the scan can never count it again.

So when do you mark a cell: when you push it, or when you pop it? Mark it when you push it. If you wait until the pop, two of a cell's neighbors can each push it before it is popped, so the same cell enters the queue twice.

Notice that this changes the input grid. If that isn't allowed, keep a separate \`vector<vector<bool>> visited\` instead.

\`\`\`cpp
class Solution {
public:
    int numIslands(vector<vector<char>>& grid) {
        if (grid.empty()) return 0;
        int rows = grid.size();
        int cols = grid[0].size();
        int dr[4] = {1, -1, 0, 0};                // the four moves: down, up, right, left
        int dc[4] = {0, 0, 1, -1};
        int count = 0;
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (grid[r][c] != '1') continue;  // water, or land already explored
                count++;                          // a new island
                queue<pair<int, int>> q;          // cells to explore, as {row, column}
                q.push({r, c});
                grid[r][c] = '0';                 // mark when pushed, so no cell enters twice
                while (!q.empty()) {
                    pair<int, int> cell = q.front();
                    q.pop();
                    for (int k = 0; k < 4; k++) {
                        int nr = cell.first + dr[k];
                        int nc = cell.second + dc[k];
                        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;   // off the map
                        if (grid[nr][nc] != '1') continue;                             // water, or marked
                        grid[nr][nc] = '0';
                        q.push({nr, nc});
                    }
                }
            }
        }
        return count;
    }
};
\`\`\`

A few C++ pieces may be new here:

- \`pair<int, int>\` holds two values, which you read as \`.first\` and \`.second\`. \`{r, c}\` builds one.
- The arrays \`dr\` and \`dc\` list the four moves. Move k changes the row by \`dr[k]\` and the column by \`dc[k]\`, so one loop checks all four neighbors.
- \`continue\` skips to the next round of the loop, just as it does in C#.

**Walk-through** on this grid, which has 3 islands:

\`\`\`text
1 1 0
0 0 1
1 0 1
\`\`\`

| the scan reaches | what happens | count |
|---|---|---|
| (0, 0), land | new island; mark and push (0, 0). Pop it: its right neighbor (0, 1) is land, so mark and push it. Pop (0, 1): no unmarked land around it | 1 |
| (0, 1) to (1, 1) | water, or already marked | 1 |
| (1, 2), land | new island; mark and push (1, 2). Pop it: (2, 2) below is land, so mark and push it. Pop (2, 2): nothing new | 2 |
| (2, 0), land | new island; its neighbors are water or off the map | 3 |
| (2, 1), (2, 2) | water, or already marked | 3 |

The function returns 3.

Notice the last row. Cell (2, 2) is land in the original grid, yet the scan skips it. Why? It was marked while the second island was explored, so by the time the scan reaches it, it reads \`'0'\`.`,
      complexity: 'O(rows × cols) time: each cell is scanned once and enters the queue at most once; O(rows × cols) memory at worst: the queue, kept in heap memory instead of on the call stack',
    },
  ],

  'coding-search': [
    {
      title: 'Search Insert Position',
      url: 'https://leetcode.com/problems/search-insert-position/',
      level: 'warm-up',
      prompt: `You get a sorted array of distinct numbers and a target. Return the index of the target if it's there. If it isn't, return the index where inserting it would keep the array sorted. Your search must run in O(log n) time. In \`[2, 4, 6]\`, target 4 gives 1 and target 5 gives 2.`,
      hint: `Both cases ask for the same position: the first index whose value is at least the target. The lesson has a function that returns exactly that.`,
      solution: `**Plan.** This looks like two problems, but it's one. In both cases, ask the same question: what's the first index whose value is at least the target?

- If the target is present, that index is where it sits.
- If it's absent, that index is where it belongs.

So the answer is the lesson's \`lowerBound\`.

Use the half-open style, where \`hi\` starts at \`nums.size()\`. Why not \`nums.size() - 1\`? Inserting after the last element is a possible answer, so the position one past the end has to stay in the range.

Each step then makes one decision. If \`nums[mid]\` is too small, the answer is to the right of \`mid\`, so \`lo = mid + 1\`. Otherwise \`mid\` itself may be the answer, so you keep it with \`hi = mid\`.

\`\`\`cpp
class Solution {
public:
    int searchInsert(vector<int>& nums, int target) {
        // Invariant: everything before lo is < target; everything from hi on is >= target.
        int lo = 0;
        int hi = nums.size();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] < target) lo = mid + 1; // mid is too small: the answer is to its right
            else hi = mid;                        // mid is >= target: the answer is mid or to its left
        }
        return lo;                                // lo == hi: the first index whose value is >= target
    }
};
\`\`\`

**Walk-through** on \`[2, 4, 6]\` with target 5:

| lo | hi | mid | nums[mid] | comparison | next |
|---|---|---|---|---|---|
| 0 | 3 | 1 | 4 | 4 < 5 | lo = 2 |
| 2 | 3 | 2 | 6 | 6 >= 5 | hi = 2 |
| 2 | 2 | | | lo == hi: stop | return 2 |

Index 2 is where 5 goes: \`[2, 4, 5, 6]\`.

So what happens with target 7, which is bigger than everything? Every comparison moves \`lo\` right, and the result is 3, one past the end. That's exactly the case the half-open range was chosen for.`,
      complexity: 'O(log n) time: the range halves every step; O(1) memory: three integers',
    },
    {
      title: 'Binary Search',
      url: 'https://leetcode.com/problems/binary-search/',
      level: 'easy',
      prompt: `You get a sorted array of distinct integers and a target. Return the index of the target, or -1 if it isn't there, in O(log n) time. In \`[1, 3, 5, 7]\`, target 7 gives 3 and target 4 gives -1.`,
      hint: `Pick the closed range \`[lo, hi]\` from the lesson table. Then make the start, the loop condition and both updates follow that one choice. What does it mean when \`lo\` passes \`hi\`?`,
      solution: `**Plan.** Keep a closed range \`[lo, hi]\`. It holds every position where the target could still be. Each step looks at the middle element and throws away half of the range:

- If the middle element is the target, return its index.
- If it's smaller, the target can only be to its right, so \`lo = mid + 1\`.
- If it's larger, the target can only be to its left, so \`hi = mid - 1\`.

Notice that both updates drop \`mid\` itself. That's safe, because you've already checked it. When \`lo > hi\`, the range is empty, which means the target isn't in the array.

\`\`\`cpp
class Solution {
public:
    int search(vector<int>& nums, int target) {
        int lo = 0;
        int hi = (int)nums.size() - 1;            // closed range [lo, hi]: both ends are candidates
        while (lo <= hi) {                        // the range still holds at least one element
            int mid = lo + (hi - lo) / 2;         // cannot overflow, unlike (lo + hi) / 2
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1; // the target can only be to the right of mid
            else hi = mid - 1;                    // the target can only be to the left of mid
        }
        return -1;                                // lo > hi: the range is empty
    }
};
\`\`\`

So why the \`(int)\` cast on the size? An **unsigned** type is a number type that can't be negative, and \`nums.size()\` returns one. For an empty vector, \`nums.size() - 1\` would wrap around to a huge number instead of -1. The cast turns the size into a normal \`int\` first, so \`hi\` becomes -1 and the loop never runs.

**Walk-through** on \`[1, 3, 5, 7]\` with target 4:

| lo | hi | mid | nums[mid] | next |
|---|---|---|---|---|
| 0 | 3 | 1 | 3 | 3 < 4: lo = 2 |
| 2 | 3 | 2 | 5 | 5 > 4: hi = 1 |
| 2 | 1 | | | lo > hi: return -1 |

Notice the last row. \`lo\` has passed \`hi\`, so no positions are left, and the function returns -1.

Now try target 7. The steps are mid = 1 (3 < 7, so lo = 2), mid = 2 (5 < 7, so lo = 3), and mid = 3, a match, so it returns 3.`,
      complexity: 'O(log n) time: each step halves the range; O(1) memory: three integers',
    },
    {
      title: 'First Bad Version',
      url: 'https://leetcode.com/problems/first-bad-version/',
      level: 'easy',
      prompt: `Versions 1 to n were released in order. Once a version is bad, every later version is bad too. Return the first bad version, using as few calls as you can to the provided \`isBadVersion(v)\`. With n = 5, where versions 4 and 5 are bad, the answer is 4.`,
      hint: `The versions form a good zone followed by a bad zone, and you want the first position of the bad zone. Which range style from the lesson finds a first position? Also check what \`lo + hi\` does when n is close to the \`int\` limit.`,
      solution: `**Plan.** Picture the example as a row: good, good, good, bad, bad. You're looking for the boundary, the first bad one. Finding a first position is exactly what the lesson's lower-bound updates do.

So this is the lesson's \`lowerBound\` loop, with two changes at the start. Versions are numbered from 1, so \`lo\` starts at 1. And \`hi\` starts at n. That second change looks like the style mixing the lesson warned about, so let's check it.

In \`lowerBound\`, \`hi\` starts one past the end, because the target might be bigger than everything, and then one past the end is the answer. That can't happen here. A bad version is guaranteed, so version n is always bad, and the answer is always somewhere from 1 to n. That's why \`hi\` can start at n.

Everything else stays half-open. The loop runs while \`lo < hi\`, and each call to \`isBadVersion\` cuts the range in half:

- If \`mid\` is bad, it may be the first bad one, so keep it with \`hi = mid\`.
- If \`mid\` is good, the first bad one is to its right, so \`lo = mid + 1\`.

When \`lo == hi\`, one candidate is left, and that's the answer. The comment on \`hi\` in the code says the same thing another way: the first bad version is always somewhere from \`lo\` to \`hi\`, and it can be \`hi\` itself.

Here's the catch in this problem. n can be 2,147,483,647, the largest \`int\`. **Overflow** is what happens when a result is too big for its type, and for an \`int\` it's undefined behavior. So \`(lo + hi) / 2\` would overflow when both are large. \`lo + (hi - lo) / 2\` cannot, because \`hi - lo\` always fits.

\`\`\`cpp
// LeetCode provides this function; you only call it:
// bool isBadVersion(int version);

class Solution {
public:
    int firstBadVersion(int n) {
        int lo = 1;
        int hi = n;                               // the first bad version is always in [lo, hi]
        while (lo < hi) {                         // stop when one candidate is left
            int mid = lo + (hi - lo) / 2;         // (lo + hi) / 2 would overflow when n is near the int limit
            if (isBadVersion(mid)) hi = mid;      // mid is bad: it may be the first bad one, so keep it
            else lo = mid + 1;                    // mid is good: the first bad one is to its right
        }
        return lo;                                // lo == hi: the only candidate left
    }
};
\`\`\`

**Walk-through** with n = 5 and first bad version 4:

| lo | hi | mid | isBadVersion(mid) | next |
|---|---|---|---|---|
| 1 | 5 | 3 | false | lo = 4 |
| 4 | 5 | 4 | true | hi = 4 |
| 4 | 4 | | | lo == hi: return 4 |

Two calls were enough. That's the payoff of halving: even for n = 2,147,483,647, the loop makes at most 31 calls.`,
      complexity: 'O(log n) time: each call halves the range, at most 31 calls for any `int` n; O(1) memory: three integers',
    },
    {
      title: 'Search in Rotated Sorted Array',
      url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
      level: 'medium',
      prompt: `The lesson worked this one, so close the lesson and write it from memory. A sorted array of distinct numbers was rotated. **Rotating** an array moves some of its front elements, in order, to the back, so \`[1, 2, 3, 4, 5]\` might now be \`[3, 4, 5, 1, 2]\`. Return the index of the target in O(log n) time, or -1 if it isn't there. In \`[3, 4, 5, 1, 2]\`, target 2 gives 4.`,
      hint: `Cut the range at \`mid\`. One of the two halves is always sorted. Decide which one, then check whether the target falls inside its values. Test your code on \`[3, 1]\` with target 1.`,
      solution: `**Plan.** Plain binary search breaks here, because the values aren't in order across the whole array. But they're almost in order. The **rotation point** is the place where a value is followed by a smaller one, like the 5 followed by 1. A rotated array has at most one, so it lies in at most one of the two halves. That means at least one half is always sorted.

Use a closed range \`[lo, hi]\`. Each step goes like this:

1. Check \`nums[mid]\`. If it's the target, you're done.
2. Find the sorted half. If \`nums[lo] <= nums[mid]\`, it's the left half, \`[lo, mid]\`. Otherwise it's the right half.
3. In the sorted half, two comparisons tell you whether the target lies between its smallest and largest values. If it does, search that half. If not, search the other one.

Why only trust the sorted half? Its smallest value sits at one end and its largest at the other, so two comparisons are enough. The other half may contain the rotation point, so its ends don't tell you what's inside.

The \`<=\` in step 2 matters. When \`lo == mid\`, the left half is a single element, and a single element is always sorted. With \`<\`, the code would treat \`[3, 1]\` as a sorted right half and return -1. That's the test from the hint.

\`\`\`cpp
class Solution {
public:
    int search(vector<int>& nums, int target) {
        int lo = 0;
        int hi = (int)nums.size() - 1;            // closed range [lo, hi]
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {          // the left half [lo, mid] is sorted
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;   // inside it: go left
                else lo = mid + 1;                                             // not inside: go right
            } else {                              // the right half [mid, hi] is sorted
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;   // inside it: go right
                else hi = mid - 1;                                             // not inside: go left
            }
        }
        return -1;
    }
};
\`\`\`

Look at the comparisons in step 3. The ones with \`nums[mid]\` use \`<\`, not \`<=\`. Step 1 already ruled out \`nums[mid] == target\`, so \`mid\` doesn't need to be included. The ones with \`nums[lo]\` and \`nums[hi]\` use \`<=\`, because those ends are still candidates.

**Walk-through** on \`[3, 4, 5, 1, 2]\` with target 2:

| lo | hi | mid | nums[mid] | sorted half | is 2 inside it? | next |
|---|---|---|---|---|---|---|
| 0 | 4 | 2 | 5 | left, values 3 to 5 | no | lo = 3 |
| 3 | 4 | 3 | 1 | left, one element: 1 | no | lo = 4 |
| 4 | 4 | 4 | 2 | found | | return 4 |

Look at the first row. The left half, 3 to 5, is sorted, and 2 isn't between 3 and 5, so the search moves right without checking those values one by one.

Then the second row. Here \`lo == mid\`, so the \`<=\` treats the single element, 1, as the sorted half. 2 isn't inside it, so the search moves right again and finds 2 at index 4.`,
      complexity: 'O(log n) time: the range halves every step; O(1) memory: three integers',
    },
  ],
};
