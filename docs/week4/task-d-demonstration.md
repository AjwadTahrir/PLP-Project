# Week 4: Task D, demonstrating the Java concept examples through MPLab

**Group 3 · M1 (group leader, Task D)** · Gantt task: *Demonstrate examples through MPLab* (W4)

For Task D the brief asks for at least five example programs that show course concepts, each one explained and demonstrated through MPLab. We have seven. This week we ran all of them through the real platform path (browser, controller, Java module) and noted down what to point out in each one.

## How to run the demo

1. Start the Java module and the controller (or our mock controller):
   `.\scripts\run-server.ps1 -Port 8083` in `languages/java`, then `python frontend\tools\mock_controller.py`.
2. Open `http://127.0.0.1:8000`, leave **Java** selected, and pick from the **Examples** menu in the playground.
3. For example 7, type `10 0 abc 4` into the **Input** box before you press **Run**.

## Results (run through MPLab, Week 4)

We ran all seven examples through `/api/execute` via the controller. All of them returned `success`, and each one took about 0.4 to 0.5 s including compiling.

| # | Example | Concept | Status | Time | What the output shows |
|---|---|---|---|---|---|
| 1 | Data Types | Fixed primitive sizes, overflow, casts, IEEE-754, `==` vs `equals`, Integer cache | success | 424 ms | `Integer.MAX_VALUE + 1 = -2147483648`, `(byte) 200 : -56`, `0.1 + 0.2 = 0.30000000000000004`, `Integer 1000 == 1000 : false` |
| 2 | Scope and Binding | Block scope, shadowing, static vs instance fields, static vs dynamic binding, closures | success | 400 ms | `Declared as Object: describe(Object)` (overload picked at compile time) vs `pet.sound() -> meow` (override picked at run time) |
| 3 | Type Checking | Static checking, `var`, generic erasure, `ClassCastException`, `ArrayStoreException`, pattern matching | success | 414 ms | `strings.getClass() == ints.getClass(): true` (erasure), and both runtime exceptions get caught |
| 4 | Parameter Passing | Pass-by-value of primitives and references, failed swap, immutable String, varargs | success | 408 ms | `After swap(first, second): first=Box(10), second=Box(20)` (nothing got swapped) |
| 5 | Recursion | Base/recursive case, naive vs memoised Fibonacci, Hanoi, no tail calls | success | 457 ms | `fibNaive(25) ... (242,785 calls)` vs `fibMemo(25) ... (49 calls)`, then a caught `StackOverflowError` |
| 6 | Object-Oriented & Functional | Interfaces with default methods, records, polymorphism, streams | success | 464 ms | The same `area()` call giving a different result for each shape, then a stream that filters and sorts them |
| 7 | Exception Handling | Checked vs unchecked exceptions, several `catch` blocks, `finally`, stdin | success | 413 ms | With input `10 0 abc 4`: `'0' -> ArithmeticException`, `'abc' -> NumberFormatException` |

### Showing a compile error (static type checking)

In example 3, uncomment the line `int n = "42";` and press **Run**. MPLab answers:

```
Compilation error - 1 compilation error; first at line 10: incompatible types: String cannot be converted to int

TypeChecking.java:10: error: incompatible types: String cannot be converted to int
        int n = "42";
                ^
1 error
```

Line 10 turns red in the editor and **Errors (1)** shows a clickable "Line 10". This is a good point in the demo to mention that Java rejected the program before running any of it, which is really the difference between static and dynamic typing.

## Suggested 5-minute script for the live demo

| Minute | Example | Point to make |
|---|---|---|
| 0–1 | 1 Data Types | Overflow wraps around without any warning, and `==` compares references, so `1000 == 1000` is false for `Integer` |
| 1–2 | 3 Type Checking | Uncomment `int n = "42";`: compile error, nothing runs. Then put it back and show the two exceptions that only happen at run time |
| 2–3 | 2 Scope and Binding | Overloading goes by the declared type, overriding goes by the actual object |
| 3–4 | 4 Parameter Passing | Get the audience to guess what the swap does first, then run it |
| 4–5 | 5 Recursion + 7 Exceptions | Memoisation takes 242,785 calls down to 49, then example 7 with stdin `10 0 abc 4` |

## Files

The examples are in `languages/java/examples/` and didn't change this week. The playground's **Examples** menu loads them from `GET /api/examples/java`, which our mock controller passes on to the Java module.
