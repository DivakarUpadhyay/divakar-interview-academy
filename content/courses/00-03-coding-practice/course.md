---
slug: coding-practice
title: Coding Round Practice (DSA in C#)
track: foundations
order: 3
group: Data Structures & Algorithms
icon: {}
color: #e8590c
summary: Big-O, arrays, strings, hashing, two pointers, sliding window, stacks, linked lists, trees, sorting, searching, recursion and the most-asked C# coding programs with solutions.
---

# Overview

Most .NET interviews include a **coding round**: 1–3 problems in 30–60 minutes, on a shared editor (CoderPad, HackerRank, Codility), on a whiteboard, or in Visual Studio over a screen share. Service companies ask classic programs (reverse a string, palindrome, Fibonacci, duplicates). Product companies ask LeetCode-style easy/medium problems (two sum, sliding window, trees).

What interviewers score:

1. **Clarifying** the problem and edge cases before coding.
2. A working **brute-force** idea, then an optimised one.
3. Clean, compiling code with good names.
4. **Testing** with examples and edge cases out loud.
5. Stating **time and space complexity**.

# Versions

Algorithms don't have versions, but the C# features you can use in a coding round do:

| Feature | Since | Useful for |
|---|---|---|
| Generic collections `List<T>`, `Dictionary<K,V>` | C# 2.0 | Everything |
| LINQ | C# 3.0 | Quick grouping/sorting |
| `HashSet<T>` | .NET 3.5 | Uniqueness / O(1) lookup |
| Tuples + swap `(a, b) = (b, a)` | C# 7 | Two pointers |
| Ranges/indices `s[^1]`, `s[1..3]` | C# 8 | Slicing |
| `PriorityQueue<TElement,TPriority>` | .NET 6 | Top-K, Dijkstra |
| Collection expressions `[1, 2, 3]` | C# 12 | Test data |
| `CountBy`, `AggregateBy`, `Index()` LINQ | .NET 9 | Frequency counting |

# Lifecycle

**How to solve a problem in an interview (UMPIRE):**

1. **Understand**: restate the problem; ask about input size, nulls, duplicates, negative numbers, sorted or not.
2. **Match**: which pattern? (hash map, two pointers, sliding window, stack, BFS/DFS, binary search, DP)
3. **Plan**: say the brute force and its complexity, then the better approach.
4. **Implement**: write clean code; talk while typing.
5. **Review**: dry-run with a small example; check edge cases (empty, one element, all same).
6. **Evaluate**: state time/space complexity and possible improvements.

# Tools

- **Visual Studio / VS Code / Rider** with `dotnet new console` for practice.
- **LINQPad**, dotnetfiddle.net, SharpLab: quick online/offline runners.
- **LeetCode, HackerRank, Codility, CodeSignal, GeeksforGeeks**: practice platforms (HackerRank/Codility are often used by Indian service companies for online tests).
- **NeetCode 150 / Blind 75**: curated problem lists by pattern.
- **BenchmarkDotNet**: compare approaches.
- **xUnit**: write tests for your own solutions.
