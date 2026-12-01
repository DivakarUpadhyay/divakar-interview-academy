---
title: Delegates, Func, Action, events and lambdas
slug: delegates-func-action-events-and-lambdas
grade: Intermediate
priority: High
---

A **delegate** is a type-safe reference to a method. `Func<..., TResult>` returns a value, `Action<...>` returns void, `Predicate<T>` returns bool.

```csharp
Func<int, int, int> add = (a, b) => a + b;
Action<string> log = msg => Console.WriteLine(msg);
Predicate<int> isEven = n => n % 2 == 0;

public class Thermostat
{
    public event EventHandler<double>? TooHot;          // event = delegate with restricted access
    public void Read(double t) { if (t > 40) TooHot?.Invoke(this, t); }
}
var th = new Thermostat();
th.TooHot += (s, t) => Console.WriteLine($"Alert {t}");
th.Read(45);
```

- **Event vs delegate:** outside the class, an event can only be subscribed (`+=`) or unsubscribed (`-=`); it cannot be invoked or reassigned.
- **Multicast:** a delegate can hold several methods; all are invoked in order.
- **Closure:** a lambda captures variables from the outer scope (by reference, not by value).

### How it works

A delegate is an object that holds a method (and, for instance methods, the target object), so you can pass behaviour around like data. A lambda is just short syntax for creating one. When a lambda uses a variable from the surrounding method, the compiler moves that variable into a hidden class shared by the method and the lambda: that is a **closure**, and it's why the lambda sees later changes to the variable.

An event is a delegate field with a lock on it: other classes can only add or remove handlers. The class that owns the event decides when to raise it, which is the observer pattern built into the language.

### Common mistakes

- Subscribing to an event on a long-lived object (a static service, the main window) from a short-lived one and never unsubscribing. The publisher keeps the subscriber alive: a classic memory leak.
- Capturing a `for` loop variable in lambdas that run later. All of them share one variable and see its final value. Copy it into a local inside the loop. (`foreach` gets a fresh variable each time since C# 5.)
- Raising an event without the null check: use `TooHot?.Invoke(...)`.
- Throwing from one handler of a multicast delegate, which stops the remaining handlers from running.

### Real-world example

LINQ is delegates everywhere: `orders.Where(o => o.Total > 100)` passes a `Func<Order, bool>`. ASP.NET Core middleware is a chain of `RequestDelegate`s, and minimal API endpoints are lambdas. In desktop apps, a button's `Click` is an event, and a file watcher raises `Changed` events that your code subscribes to.

### Try it yourself

1. Write a method `Retry(Func<Task> action, int times)` and call it with a lambda.
2. Create a `Stock` class with a `PriceChanged` event and two subscribers that react differently.
3. Reproduce the `for` loop closure bug with a list of `Action`s, then fix it.
