// The same small problems written in every MPLab language, for the Compare page.
// Each version is written the way that language would normally do it, so the differences
// between paradigms show: loops vs recursion vs folds vs logic rules.

export const PROBLEMS = [
  {
    id: "factorial",
    title: "Factorial (recursion)",
    stdin: "10",
    question: "How does each language express recursion, and how does it handle big numbers?",
    programs: {
      c: {
        note: "Recursion with the ternary operator. long long overflows after 20!.",
        code: `#include <stdio.h>

long long factorial(int n) {
    return n <= 1 ? 1 : n * factorial(n - 1);
}

int main(void) {
    int n;
    scanf("%d", &n);
    printf("%lld\\n", factorial(n));
    return 0;
}
`,
      },
      cpp: {
        note: "Same as C, but with iostream instead of scanf/printf.",
        code: `#include <iostream>

long long factorial(int n) {
    return n <= 1 ? 1 : n * factorial(n - 1);
}

int main() {
    int n;
    std::cin >> n;
    std::cout << factorial(n) << std::endl;
}
`,
      },
      java: {
        note: "A static method inside a class - every Java function lives in a class.",
        code: `import java.util.Scanner;

public class Main {
    static long factorial(int n) {
        return n <= 1 ? 1 : n * factorial(n - 1);
    }

    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        System.out.println(factorial(n));
    }
}
`,
      },
      python: {
        note: "Python integers never overflow, so this also works for 100!.",
        code: `def factorial(n):
    return 1 if n <= 1 else n * factorial(n - 1)


n = int(input())
print(factorial(n))
`,
      },
      javascript: {
        note: "Normal numbers lose precision after 2^53, so this uses BigInt (the n suffix).",
        code: `const n = Number(require("fs").readFileSync(0, "utf8").trim());

const factorial = (k) => (k <= 1 ? 1n : BigInt(k) * factorial(k - 1));

console.log(factorial(n).toString());
`,
      },
      go: {
        note: "Explicit types everywhere; int64 overflows after 20! like C.",
        code: `package main

import "fmt"

func factorial(n int) int64 {
\tif n <= 1 {
\t\treturn 1
\t}
\treturn int64(n) * factorial(n-1)
}

func main() {
\tvar n int
\tfmt.Scan(&n)
\tfmt.Println(factorial(n))
}
`,
      },
      ruby: {
        note: "Everything is an expression; the last value is returned. Integers grow as needed.",
        code: `def factorial(n)
  n <= 1 ? 1 : n * factorial(n - 1)
end

puts factorial(gets.to_i)
`,
      },
      php: {
        note: "Type declarations are optional; here they are used for clarity.",
        code: `<?php
function factorial(int $n): int {
    return $n <= 1 ? 1 : $n * factorial($n - 1);
}

$n = (int) trim(fgets(STDIN));
echo factorial($n), "\\n";
`,
      },
      haskell: {
        note: "Pattern matching instead of if/else, and Integer has no size limit.",
        code: `factorial :: Integer -> Integer
factorial 0 = 1
factorial n = n * factorial (n - 1)

main :: IO ()
main = do
  n <- readLn
  print (factorial n)
`,
      },
      prolog: {
        note: "Not a function but a relation: factorial(N, F) is true when F is N!.",
        code: `:- initialization(main, main).

factorial(0, 1) :- !.
factorial(N, F) :-
    N > 0,
    N1 is N - 1,
    factorial(N1, F1),
    F is N * F1.

main :-
    read_line_to_string(user_input, Line),
    number_string(N, Line),
    factorial(N, F),
    format("~w~n", [F]).
`,
      },
    },
  },
  {
    id: "sum",
    title: "Sum of a list (loops vs folds)",
    stdin: "4 8 15 16 23 42",
    question: "Imperative languages change a variable in a loop; functional ones fold over the list.",
    programs: {
      c: {
        note: "A while loop that keeps adding to a variable - classic imperative style.",
        code: `#include <stdio.h>

int main(void) {
    long long sum = 0;
    int x;
    while (scanf("%d", &x) == 1) {
        sum += x;
    }
    printf("%lld\\n", sum);
    return 0;
}
`,
      },
      cpp: {
        note: "Read into a vector, then std::accumulate does the loop for us.",
        code: `#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<long long> nums;
    long long x;
    while (std::cin >> x) nums.push_back(x);
    std::cout << std::accumulate(nums.begin(), nums.end(), 0LL) << std::endl;
}
`,
      },
      java: {
        note: "Streams (Java 8+) let Java write this in a functional style.",
        code: `import java.util.Arrays;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        String line = new Scanner(System.in).nextLine().trim();
        long sum = Arrays.stream(line.split("\\\\s+")).mapToLong(Long::parseLong).sum();
        System.out.println(sum);
    }
}
`,
      },
      python: {
        note: "Built-in sum over a lazy map - two lines.",
        code: `numbers = map(int, input().split())
print(sum(numbers))
`,
      },
      javascript: {
        note: "reduce is a fold: it combines the list into one value.",
        code: `const nums = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);
console.log(nums.reduce((total, x) => total + x, 0));
`,
      },
      go: {
        note: "Go has only one loop keyword, for; here it reads until the input ends.",
        code: `package main

import "fmt"

func main() {
\tsum := 0
\tvar x int
\tfor {
\t\tif _, err := fmt.Scan(&x); err != nil {
\t\t\tbreak
\t\t}
\t\tsum += x
\t}
\tfmt.Println(sum)
}
`,
      },
      ruby: {
        note: "Method chaining on one line: split, convert, sum.",
        code: `puts gets.split.map(&:to_i).sum
`,
      },
      php: {
        note: "Array functions instead of a loop.",
        code: `<?php
$numbers = array_map('intval', preg_split('/\\s+/', trim(fgets(STDIN))));
echo array_sum($numbers), "\\n";
`,
      },
      haskell: {
        note: "words, map and sum composed together - no variables are changed.",
        code: `main :: IO ()
main = do
  line <- getLine
  print (sum (map read (words line) :: [Integer]))
`,
      },
      prolog: {
        note: "The sum is defined by two rules: an empty list sums to 0, otherwise head + sum of tail.",
        code: `:- initialization(main, main).

total([], 0).
total([X|Xs], S) :-
    total(Xs, S0),
    S is S0 + X.

main :-
    read_line_to_string(user_input, Line),
    split_string(Line, " ", " ", Parts),
    exclude(==(""), Parts, Words),
    maplist(number_string, Numbers, Words),
    total(Numbers, Sum),
    format("~w~n", [Sum]).
`,
      },
    },
  },
];
