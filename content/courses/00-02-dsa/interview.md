## [Beginner|High] What is Big-O notation? Give examples.

It describes how an algorithm's time or memory grows with input size n, ignoring constants and smaller terms. O(1) dictionary lookup, O(log n) binary search, O(n) one loop, O(n log n) good sorts, O(n²) nested loops over the same data, O(2ⁿ) all subsets. It lets you predict whether a solution scales: e.g. O(n²) on a million items is ~10¹² operations, too slow.

## [Beginner|High] Array vs linked list: when do you use each?

Arrays (and `List<T>`) store elements contiguously: O(1) index access, cache-friendly iteration, but O(n) inserts/removes in the middle. Linked lists store nodes with pointers: O(1) insert/remove at a known node, but O(n) access by position and poor cache locality. In practice `List<T>` wins most of the time; linked lists suit frequent middle insertions with a node reference (LRU caches pair a linked list with a dictionary).

## [Beginner|High] How does a hash table (Dictionary) work?

It computes the key's hash code, maps it to a bucket (`hash % size`), and stores the entry there; lookups recompute the hash, go to the bucket and compare with `Equals`. Collisions are handled by chaining or probing; when the load factor grows, it resizes and rehashes. Average O(1) insert/lookup/delete, worst O(n) if many keys collide. Keys must have consistent `Equals`/`GetHashCode` and shouldn't change while stored.

## [Beginner|High] Stack vs queue: examples of where each is used?

Stack is LIFO: function call stack, undo/redo, browser back button, expression evaluation, DFS. Queue is FIFO: print jobs, request/message queues, thread-pool work items, BFS. Both have O(1) push/pop or enqueue/dequeue.

## [Beginner|High] Explain binary search. What is required to use it?

The data must be sorted. Compare the target with the middle element; if smaller, search the left half, otherwise the right half; repeat until found or the range is empty: O(log n). Compute the middle as `lo + (hi - lo) / 2` to avoid overflow. Database index seeks work on the same principle over B-tree pages.

## [Intermediate|High] Compare quicksort and merge sort.

Both average O(n log n). Merge sort is always O(n log n), stable, but needs O(n) extra memory: good for linked lists and external sorting of huge data. Quicksort sorts in place (O(log n) stack), is usually faster in practice thanks to cache locality, but is O(n²) in the worst case with bad pivots and is not stable. .NET's `Array.Sort` uses introsort to avoid the worst case.

## [Intermediate|High] What is a binary search tree? What happens if it becomes unbalanced?

A binary tree where every node's left subtree has smaller keys and right subtree larger keys, so search/insert/delete follow one path: O(height). Balanced height is log n; inserting sorted data into a plain BST makes it a linked list with O(n) operations. Self-balancing trees (AVL, red-black) and B-trees keep the height logarithmic: SQL Server indexes are B+ trees.

## [Intermediate|High] BFS vs DFS?

BFS explores level by level using a queue: finds the shortest path in unweighted graphs, uses memory proportional to the widest level. DFS goes as deep as possible using recursion or a stack, good for connectivity, cycle detection, topological sort and backtracking, uses memory proportional to depth. Both are O(V + E).

## [Intermediate|High] What is dynamic programming? How is it different from recursion?

DP solves problems with overlapping subproblems and optimal substructure by storing subproblem results (memoisation top-down, or a table bottom-up) so each is computed once. Plain recursion may recompute the same subproblem exponentially many times (naive Fibonacci O(2ⁿ) vs DP O(n)). Typical DP problems: coin change, knapsack, longest common subsequence, edit distance, climbing stairs.

## [Intermediate|Medium] What is a heap and what is it used for?

A complete binary tree stored in an array where each parent is smaller (min-heap) or larger (max-heap) than its children. Peek min/max O(1), insert and remove O(log n). Used for priority queues (`PriorityQueue<T,P>`), scheduling, top-K problems, merging sorted streams, Dijkstra's algorithm and heapsort.

## [Intermediate|Medium] What are greedy algorithms? When do they fail?

They pick the locally best option at each step without revisiting. They are correct only when the problem has the greedy-choice property: e.g. activity selection, Dijkstra, Huffman coding. They fail on problems like coin change with arbitrary coins (coins 1, 3, 4 for amount 6: greedy gives 4+1+1, optimal is 3+3), where DP is needed.

## [Advanced|Medium] How does a B-tree differ from a binary search tree and why do databases use it?

A B-tree node holds many keys and has many children (high fan-out), so the tree is very shallow: a few levels cover millions of rows. Each node maps to a disk/database page (8 KB in SQL Server), so a lookup reads only a handful of pages. B+ trees keep all data/rows at the leaf level and link leaves for fast range scans. Binary trees would be far deeper and cause many more page reads.

## [Advanced|Medium] How would you implement an LRU cache with O(1) operations?

Combine a dictionary (key → linked-list node) with a doubly linked list ordered by recent use. Get: look up the node in the dictionary, move it to the front. Put: update/move to front, or insert at the front; if over capacity, remove the tail node and its dictionary entry. Both operations are O(1). In .NET, `LinkedList<T>` + `Dictionary<K, LinkedListNode<T>>`.

## [Scenario|High] A report compares two lists of 200,000 customer ids with nested loops and takes 20 minutes. Fix it.

Nested loops are O(n × m) ≈ 4 × 10¹⁰ comparisons. Put one list into a `HashSet<int>` (O(m)) and check each id of the other list with `Contains` (O(1) average): O(n + m), milliseconds. Or sort both and merge with two pointers (O(n log n)), or let SQL do it with an indexed JOIN/EXISTS.

## [Scenario|High] An autocomplete box queries `WHERE Name LIKE '%term%'` on 5 million products and is slow. How would you improve it?

A leading wildcard can't use a B-tree index, so every keystroke scans the table. Options: prefix search `LIKE 'term%'` on an indexed column (index seek), a trie or sorted in-memory list of names for prefix lookups, full-text search (SQL Server full-text index, Azure AI Search, Elasticsearch) for word matches, debounce keystrokes and limit to top 10, cache popular prefixes.

## [Scenario|Medium] You need the 10 most frequent error codes from 50 million log lines. What algorithm?

Stream the lines once, counting with a `Dictionary<string, int>` (O(n) time, O(k) memory for k distinct codes), then select the top 10 with a min-heap of size 10 (O(k log 10)) or sort the k entries. Don't load all lines into memory. For distributed data, count per partition and merge counts (map-reduce).
