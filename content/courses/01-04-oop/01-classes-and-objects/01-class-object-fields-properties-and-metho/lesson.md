---
title: Class, object, fields, properties and methods
slug: class-object-fields-properties-and-methods
grade: Basic
priority: High
---

A **class** is a blueprint; an object is an instance created from it at runtime.

```csharp
public class BankAccount
{
    private decimal _balance;                       // field (state): private
    public string Owner { get; }                    // read-only property
    public decimal Balance => _balance;             // computed property

    public BankAccount(string owner, decimal opening = 0)   // constructor
    {
        Owner = owner;
        _balance = opening;
    }

    public void Deposit(decimal amount)             // method (behaviour)
    {
        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount));
        _balance += amount;
    }
}

var acc = new BankAccount("Divakar", 500);           // object
acc.Deposit(250);
Console.WriteLine(acc.Balance);                      // 750
```
