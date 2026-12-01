## [Beginner|High] Reverse a string without using built-in Reverse.

Convert to a `char[]`, swap from both ends towards the middle with two pointers, then build a new string. O(n) time, O(n) space for the array (strings are immutable, so you can't do it in place).

```csharp
static string Reverse(string s)
{
    var c = s.ToCharArray();
    for (int i = 0, j = c.Length - 1; i < j; i++, j--) (c[i], c[j]) = (c[j], c[i]);
    return new string(c);
}
```

Mention: for user-visible text with emoji or combining characters, use `StringInfo` text elements.

## [Beginner|High] Check whether a string is a palindrome.

Two pointers from both ends, skip non-alphanumerics, compare case-insensitively. O(n) time, O(1) space. Simple version: `s == new string(s.Reverse().ToArray())`, which is O(n) extra space.

```csharp
static bool IsPal(string s)
{
    for (int i = 0, j = s.Length - 1; i < j; i++, j--)
        if (char.ToLower(s[i]) != char.ToLower(s[j])) return false;
    return true;
}
```

## [Beginner|High] Print the Fibonacci series up to n terms.

```csharp
long a = 0, b = 1;
for (int i = 0; i < n; i++) { Console.Write($"{a} "); (a, b) = (b, a + b); }
```

Iterative is O(n) time and O(1) space. Naive recursion `F(n-1)+F(n-2)` is O(2ⁿ): mention memoisation if asked for recursion.

## [Beginner|High] Find duplicate elements in an array.

Use a `HashSet<int>`: `Add` returns false when the item already exists. O(n) time, O(n) space. LINQ alternative: `arr.GroupBy(x => x).Where(g => g.Count() > 1).Select(g => g.Key)`. If O(1) space is required and the array can be modified: sort first (O(n log n)) and compare neighbours.

```csharp
var seen = new HashSet<int>();
var dups = arr.Where(x => !seen.Add(x)).Distinct().ToList();
```

## [Beginner|High] Count the occurrences of each character in a string.

```csharp
var counts = new Dictionary<char, int>();
foreach (var c in s) counts[c] = counts.GetValueOrDefault(c) + 1;
// LINQ: s.GroupBy(c => c).ToDictionary(g => g.Key, g => g.Count());
// .NET 9: s.CountBy(c => c)
```

O(n) time, O(k) space where k = distinct characters.

## [Beginner|High] Find the second largest number in an array.

Single pass tracking `first` and `second` (skip values equal to `first` if distinct values are needed). O(n), O(1). Sorting is simpler but O(n log n): `arr.Distinct().OrderByDescending(x => x).Skip(1).First()`. Clarify: what if all elements are the same or there's only one?

## [Beginner|Medium] Check whether two strings are anagrams.

Same length + same character counts. Use an `int[26]` count array (lowercase a–z) incrementing for one string and decrementing for the other: O(n) time, O(1) space. Or sort both and compare, O(n log n). For Unicode use a `Dictionary<char,int>`.

## [Beginner|Medium] Swap two numbers without a third variable.

`(a, b) = (b, a);` in modern C#. Classic answers: arithmetic `a = a + b; b = a - b; a = a - b;` (can overflow) or XOR `a ^= b; b ^= a; a ^= b;` (integers only).

## [Intermediate|High] Two Sum: return indexes of two numbers that add up to a target.

Brute force: two loops, O(n²). Optimal: one pass with a `Dictionary<value, index>`. For each number, check whether `target - number` was seen. O(n) time, O(n) space. If the array is sorted, use two pointers in O(1) space.

```csharp
var seen = new Dictionary<int, int>();
for (int i = 0; i < nums.Length; i++)
{
    if (seen.TryGetValue(target - nums[i], out var j)) return [j, i];
    seen[nums[i]] = i;
}
```

## [Intermediate|High] Find the length of the longest substring without repeating characters.

Sliding window: keep the last index of each character. When a repeat appears inside the window, move `start` past its previous position, and track the max window length. O(n) time, O(k) space. Example: "abcabcbb" → 3 ("abc").

## [Intermediate|High] Find the maximum subarray sum (Kadane's algorithm).

At each element, either extend the current subarray or start fresh: `cur = max(a[i], cur + a[i])`, and `best = max(best, cur)`. O(n) time, O(1) space. Works with all-negative arrays if you initialise with `a[0]`. Example: [-2,1,-3,4,-1,2,1,-5,4] → 6 ([4,-1,2,1]).

## [Intermediate|High] Check for balanced parentheses.

Push opening brackets on a `Stack<char>`. For each closing bracket, the stack must be non-empty and the top must match. At the end the stack must be empty. O(n) time and space.

## [Intermediate|High] Reverse a linked list.

Iterate with three pointers: `prev`, `current`, `next`. Save `next`, point `current.Next` to `prev`, advance both. Return `prev`. O(n) time, O(1) space. Recursive version: O(n) stack space.

## [Intermediate|High] Detect a loop in a linked list.

Floyd's cycle detection: slow pointer moves one step, fast moves two. If they meet, there is a cycle; if fast reaches null, there isn't. O(n) time, O(1) space. To find the cycle start, reset one pointer to head and move both one step at a time until they meet. Alternative: a `HashSet` of visited nodes (O(n) space).

## [Intermediate|High] Implement binary search. What is its complexity?

On a **sorted** array, compare with the middle element and discard half each time: O(log n) time, O(1) space iteratively. Compute `mid = lo + (hi - lo) / 2` to avoid overflow. Variants: first/last occurrence, search in a rotated array, lower bound.

## [Intermediate|Medium] What sorting algorithm does .NET use? Is it stable?

`Array.Sort` and `List<T>.Sort` use **introspective sort** (quicksort, switching to heapsort when recursion is too deep, and insertion sort for small partitions). It's O(n log n) worst case and not stable. `Enumerable.OrderBy` (LINQ) is a stable sort. Use LINQ when equal elements must keep their original order.

## [Intermediate|Medium] Find the height of a binary tree and print it level by level.

Height: recursive `1 + max(height(left), height(right))`, with null = 0. Level-order: BFS with a `Queue`, processing `queue.Count` nodes per level. Both are O(n). Space is O(h) for recursion and O(w) for the queue (h = height, w = max width).

## [Advanced|High] Design and implement an LRU cache with O(1) get and put.

Combine a `Dictionary<key, LinkedListNode>` for O(1) lookup with a doubly `LinkedList` ordered by recency. On get: move the node to the front. On put: update and move to the front, or insert at the front. If over capacity, remove the **last** node and its dictionary entry. Thread safety: wrap in a lock or use per-key strategies. In production use `MemoryCache` with a size limit.

## [Advanced|Medium] Find the top K frequent elements.

Count with a dictionary, O(n). Then either sort by count, O(n log n), or use a **min-heap of size k** (`PriorityQueue<int,int>`), O(n log k). Bucket sort by frequency gives O(n). Discuss the trade-offs.

## [Advanced|Medium] Count the number of islands in a 2D grid.

Scan the grid. When you find unvisited land (`'1'`), increment the count and flood-fill (DFS or BFS) to mark the whole island visited. O(rows × cols) time; recursion depth can reach rows × cols, so use an explicit stack or queue for big grids. Union-Find is an alternative.

## [Scenario|High] You are given 10 million log lines and must find the top 10 most frequent IP addresses with limited memory. How?

If the distinct IPs fit in memory: stream the file line by line (`File.ReadLines`), count in a `Dictionary<string,int>`, then keep a min-heap of size 10, O(n log 10). If not: **partition** by hash of the IP into N temp files so each file's distinct IPs fit in memory, count each file, and merge the per-file top-10s. For a stream with bounded error, use a Count-Min Sketch or the Space-Saving algorithm. In practice you'd load the data into SQL/Kusto and `GROUP BY ... ORDER BY COUNT(*) DESC`.

## [Scenario|High] The interviewer says your O(n²) solution works: "can you do better?" What's your approach?

Find the repeated work in the inner loop. Usual upgrades: (1) a **hash map/set** to replace an inner search, O(n²) → O(n); (2) sort + two pointers, O(n log n); (3) a sliding window for contiguous subarray/substring problems; (4) prefix sums for range sums; (5) a heap for top-K; (6) binary search on a sorted structure or on the answer; (7) memoisation/DP for overlapping subproblems. Say the trade-off (more memory for less time).

## [Scenario|Medium] You get stuck halfway through a coding problem in an interview. What do you do?

Keep talking. Restate what works so far, try a smaller example by hand to spot the pattern, consider brute force if the optimal approach is stuck, and ask a clarifying question or for a hint. A working brute-force solution with a clear explanation scores better than a half-written optimal one. Test what you have and state its complexity.
