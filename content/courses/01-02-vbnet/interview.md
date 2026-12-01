## [Beginner|High] What is the difference between VB.NET and C#?

Both compile to the same IL and run on the same CLR with the same libraries, so performance is the same. Differences are syntax and features: VB.NET uses English-like keywords, is case-insensitive, line-based with `End` blocks, has XML literals, `My` namespace, `WithEvents/Handles` and optional late binding; C# uses C-style syntax, is case-sensitive and gets new language features every year while VB.NET has been feature-stable since 2020. Most new projects use C#; VB.NET is mainly maintained in legacy systems.

## [Beginner|High] What do Option Strict, Option Explicit and Option Infer do?

Option Explicit On requires variables to be declared. Option Strict On disallows implicit narrowing conversions and late binding: catching type errors at compile time (strongly recommended). Option Infer On lets `Dim x = 5` infer the type from the initializer. Set them per project (Compile settings) or per file at the top.

## [Beginner|High] What is the difference between Sub and Function?

A `Sub` performs an action and returns no value (C# `void` method). A `Function` returns a value with `Return` (or by assigning to the function name in old code). Both can take ByVal/ByRef, Optional and ParamArray parameters.

## [Beginner|High] ByVal vs ByRef?

ByVal (the default) passes a copy of the value: for reference types, a copy of the reference, so the method can modify the object but not replace the caller's variable. ByRef passes the variable itself, so assigning a new value inside the method changes the caller's variable (C# `ref`).

## [Beginner|Medium] What are the VB.NET equivalents of static, this, null and abstract?

`static` → `Shared` (and a `Module` is like a static class), `this` → `Me`, `base` → `MyBase`, `null` → `Nothing`, `abstract class` → `MustInherit`, `abstract method` → `MustOverride`, `virtual` → `Overridable`, `override` → `Overrides`, `sealed` → `NotInheritable`, `internal` → `Friend`.

## [Beginner|Medium] Why does `Dim arr(5) As Integer` create 6 elements?

VB.NET array declarations specify the **upper bound**, not the length, and arrays are zero-based, so `arr(5)` has indexes 0 to 5 = 6 elements. In C#, `new int[5]` specifies the length (indexes 0–4). A classic off-by-one source when converting code.

## [Intermediate|High] And vs AndAlso, Or vs OrElse?

`And`/`Or` always evaluate both operands (and also act as bitwise operators on integers). `AndAlso`/`OrElse` short-circuit: the second operand is evaluated only if needed. Use `AndAlso` for conditions like `If obj IsNot Nothing AndAlso obj.IsActive Then` to avoid NullReferenceException.

## [Intermediate|High] How are events handled in VB.NET?

Declare with `Event`, raise with `RaiseEvent`. Subscribe statically by declaring the field `WithEvents` and adding a `Handles obj.EventName` clause to the handler (common in WinForms/Web Forms code-behind), or dynamically with `AddHandler obj.Event, AddressOf Handler` and `RemoveHandler` (like C# `+=`/`-=`).

## [Intermediate|High] DirectCast vs CType vs TryCast?

`DirectCast` performs a type cast requiring an inheritance/interface relationship and throws `InvalidCastException` on failure (fast, like C# `(T)x`). `CType` performs any defined conversion including VB conversions (string to integer) and user-defined conversions. `TryCast` returns `Nothing` instead of throwing (reference types only, like C# `as`).

## [Intermediate|Medium] What is the difference between On Error GoTo and Try/Catch?

`On Error GoTo label` / `Resume Next` is legacy unstructured error handling from VB6: errors jump to a label or are silently skipped, making flow hard to follow and hiding failures. `Try/Catch/Finally` is structured exception handling with typed exceptions, filters (`When`), `Finally` cleanup and proper rethrowing. Use Try/Catch; refactor On Error when touching old code.

## [Intermediate|Medium] What is a Module in VB.NET?

A container whose members are implicitly `Shared` and which can't be instantiated or inherited: compiled as a sealed class with static members (C# static class). Module members can be called without qualifying the module name, which is convenient for helper functions and `Sub Main`.

## [Intermediate|Medium] What are XML literals?

A VB-only feature that lets you write XML directly in code as `XElement`/`XDocument` objects, embed expressions with `<%= %>`, and query with axis properties (`.<child>`, `...<descendant>`, `.@attribute`). Handy for generating and reading XML configuration or reports with LINQ to XML.

## [Advanced|Medium] Can a C# project and a VB.NET project be in the same solution?

Yes. Each project compiles to IL in its own assembly, and projects reference each other normally (same CTS types). A single project can't mix languages. This makes gradual migration possible: put new code in C# libraries consumed by the VB application. Keep public APIs CLS-compliant (avoid names differing only by case, which VB can't distinguish).

## [Advanced|Medium] Does VB.NET run on .NET 8/10?

Yes for console, class libraries, WinForms and WPF (and Worker Services); the compiler is part of Roslyn. VB.NET won't get new language features, ASP.NET Core has no VB templates (you can still reference VB libraries from ASP.NET Core C# projects), and Web Forms stays on .NET Framework.

## [Scenario|High] You must maintain a large VB.NET Web Forms app and gradually move it to modern .NET. What is your plan?

Stabilise first: source control, Option Strict On, logging, tests on critical flows. Extract business logic from code-behind into class libraries (VB or new C#), target `netstandard2.0` where possible so both old and new apps can use them. Put a reverse proxy (YARP/IIS ARR) in front and rebuild pages/features in ASP.NET Core (C#) one area at a time, sharing authentication and the database (strangler fig). Retire Web Forms pages as their replacements go live.

## [Scenario|Medium] After converting a VB function to C#, string results are off by one character. Why?

VB's classic string functions (`Mid`, `InStr`, `Left`) are **1-based**, while .NET methods (`Substring`, `IndexOf`) are 0-based, and `InStr` returns 0 for "not found" while `IndexOf` returns −1. Converters sometimes translate them literally. Fix the indexes, add unit tests comparing old and new outputs for typical inputs.
