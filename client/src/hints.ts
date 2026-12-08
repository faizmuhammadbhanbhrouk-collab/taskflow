// Per-task JavaScript hints, ported verbatim from Faiz's own TaskFlow Pro
// project (JS_HINTS_DATABASE in assignments-main/index.html) — the same
// hint content the reference site (sirsuneel.netlify.app) shows in its
// "JavaScript Task Hint" modal. Keys match the JS catalog task file names.
// The last 24 entries (advance-01…24) are authored for this app for the
// JS ADVANCE assignments added from the JavaScript Notes' 10 advanced
// topics, in the same format.

export interface JsHint {
  title: string;
  badge: string;
  objective: string;
  steps: string[];
  code: string;
  tip: string;
  path: string;
}

export const JS_HINTS: Record<string, JsHint> = {
  roadmap_assignments: {
    title: "JavaScript Core Roadmap Masterclass",
    badge: "Full Syllabus (Task 1 to 21)",
    objective:
      "Comprehensive roadmap tasks covering JS output methods, variables, arithmetic operators, if-else conditions, and logical comparisons.",
    steps: [
      "Open this master guide to view all 21 tasks organized sequentially.",
      "Each task card features detailed requirements, expected outputs, and expandable hint boxes.",
      "Complete each assignment file in VS Code or your browser to master JavaScript fundamentals.",
    ],
    code: `// All 21 JavaScript Core Roadmap Tasks
// Open roadmap_assignments.html for the complete interactive guide!`,
    tip: "Use the hints whenever you want a thinking clue on how to write the logic for any task.",
    path: "Javascript assignments/roadmap_assignments.html",
  },
  "task0-0": {
    title: "Task 0-0: 100 JS Beginner Fundamentals Explorer",
    badge: "100 Fundamentals & Output Methods",
    objective:
      "Master 100 beginner challenges: HTML outputs, document.write, variable manipulation, arithmetic operations, string concatenation, and DOM styling.",
    steps: [
      "Pattern 1 (Output Methods): `document.write('Text')`, `alert('Hello')`.",
      "Pattern 2 (Variables & Strings): `let name = 'Ali'; document.write('Hello ' + name);`.",
      "Pattern 3 (Basic Math): `let sum = a + b; let diff = a - b;`.",
      "Pattern 4 (DOM Modification): `document.getElementById('id').innerHTML = 'Updated';`.",
      "Click '🚀 Open Assignment File' to explore all 100 questions with live search, filters, and individual logic clues!",
    ],
    code: `// Core Patterns across all 100 Beginner Questions:
document.write("Hello <br>");
let name = "Ali"; document.write("My name is " + name);
document.write(10 + 5); // 15
document.getElementById("txt").style.color = "red";`,
    tip: "Open task0-0.html to search any question (Q1 to Q100) and reveal its individual logic clue!",
    path: "Javascript assignments/task0-0.html",
  },
  "task0-1": {
    title: "Task 0-1: 100 Practice Programs Explorer",
    badge: "100 Programs & DOM Logic",
    objective:
      "Master 100 essential JavaScript practice exercises covering button clicks, inputs, arithmetic, modulus, conditions, and DOM styles.",
    steps: [
      "Pattern 1 (Buttons & Alerts): `onclick=\"alert('Hello')\"` or `innerHTML = 'Hello'`.",
      "Pattern 2 (Inputs & Math): `let n = Number(input.value);` -> compute sum, double, half, square.",
      "Pattern 3 (Even/Odd & Multiples): `if (num % 2 === 0)` (Even), `if (num % 5 === 0)` (Divisible by 5).",
      "Pattern 4 (DOM Colors & Styles): `element.style.color = 'red'; element.style.display = 'none';`.",
      "Pattern 5 (String Tools): `text.toUpperCase()`, `text.length`, `text.trim()`.",
      "Click '🚀 Open Assignment File' below to view individual hints for all Q1 to Q100!",
    ],
    code: `// 6 Core Formulas for All 100 Practice Programs:
// 1. Alert: alert("Hello");
// 2. Input value: let val = document.getElementById("in").value;
// 3. Math: let square = Number(val) * Number(val);
// 4. Even/Odd: if (Number(val) % 2 === 0) { ... }
// 5. DOM Style: document.getElementById("txt").style.color = "red";
// 6. Uppercase: val.toUpperCase();`,
    tip: "Open task0-1.html to search any specific question (Q1 to Q100) and reveal its individual logic clue!",
    path: "Javascript assignments/task0-1.html",
  },
  "task0-2": {
    title: "Task 0-2: 100 Intermediate Exercises Explorer",
    badge: "100 Logic, Arrays & Loops",
    objective:
      "Master 100 intermediate challenges: compound conditionals (&&, ||), loops, number theory (primes, factors, palindrome, fibonacci), array methods, objects, and functions.",
    steps: [
      "Pattern 1 (Logical && / ||): Range checks, multiples, and nested evaluations.",
      "Pattern 2 (Loops & Series): For/while loops, sum of N, multiplication tables, factorials.",
      "Pattern 3 (Array Transformations): `arr.filter()`, `arr.reduce()`, `arr.map()`, min/max.",
      "Pattern 4 (Objects & Functions): Key-value lookups, utility functions, and DOM counters.",
      "Click '🚀 Open Assignment File' to explore all 100 questions with live search, filters, and individual logic clues!",
    ],
    code: `// Key Patterns across 100 Intermediate Questions:
if (num % 2 === 0 && num > 10) { ... }
for(let i=1; i<=10; i++) { ... }
let evens = arr.filter(n => n % 2 === 0);
function isPalindrome(s) { return s === s.split('').reverse().join(''); }`,
    tip: "Open task0-2.html to search any question (Q1 to Q100) and reveal its individual logic clue!",
    path: "Javascript assignments/task0-2.html",
  },
  "task0-3": {
    title: "Task 0-3: 100 Logic & Algorithms Challenges",
    badge: "100 Algorithms & Puzzles",
    objective:
      "Master 100 advanced logic challenges: conditionals, geometry, billing systems, mathematical algorithms, data validation, sorting, and game mechanics.",
    steps: [
      "Pattern 1 (Conditionals & Geometry): Leap years, triangle angle validity, quadrant checks.",
      "Pattern 2 (Business & Billing): Slabs, discounts, cart totals, loan EMI formulas.",
      "Pattern 3 (Algorithms & Series): Armstrong numbers, prime factors, anagrams, Caesar cipher.",
      "Pattern 4 (Validation & Security): IPv4 checks, password strength, regex extraction, credit card masking.",
      "Click '🚀 Open Assignment File' to explore all 100 questions with live search, filters, and individual logic clues!",
    ],
    code: `// Key Patterns across 100 Algorithmic Questions:
if ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0) // Leap Year
if (a + b + c === 180 && a > 0 && b > 0 && c > 0) // Triangle
let payable = qty - Math.floor(qty / 3); // Buy 2 Get 1 Free`,
    tip: "Open task0-3.html to search any question (Q1 to Q100) and reveal its individual logic clue!",
    path: "Javascript assignments/task0-3.html",
  },
  task1: {
    title: "Task 1: Birth Year Finder",
    badge: "Prompt & Subtraction",
    objective:
      "Prompt the user for Name and Age, calculate their birth year (2026 - age), and display the result.",
    steps: [
      "Take the name from the user: `let name = prompt('Name:');`.",
      "To take the age input, use `Number(prompt('Age:'))`.",
      "To calculate the birth year, subtract with `2026 - age`.",
      "Show the result in both the alert and the console.",
    ],
    code: `let name = prompt("Enter your name:");
let age = Number(prompt("Enter your age:"));

// Clue: Subtract age from current year (2026)
let birthYear = 2026 - /* your age variable */;

// Combine with string using + operator
let message = "Hello " + name + ", you were born in " + birthYear + ".";
alert(message);`,
    tip: "`prompt()` always returns text (string). Convert with `Number()` before subtraction!",
    path: "Javascript assignments/task1.html",
  },
  task2: {
    title: "Task 2: Even or Odd Checker",
    badge: "Modulus & DOM",
    objective:
      "Determine whether an entered number is even or odd and output to screen.",
    steps: [
      "Read the input value as a number: `Number(document.getElementById('num').value)`.",
      "Use the modulo operator `% 2`: if the remainder is 0 it is Even, otherwise Odd.",
      "Display the result text with `.innerHTML`.",
    ],
    code: `function check() {
    let num = Number(document.getElementById("num").value);

    // Clue: Check remainder when divided by 2
    if (num % 2 === 0) {
        // Display Even Number
    } else {
        // Display Odd Number
    }
}`,
    tip: "Even numbers leave a remainder of 0 when divided by 2 (`num % 2 === 0`).",
    path: "Javascript assignments/task2.html",
  },
  task3: {
    title: "Task 3: Color Changer & Voter Eligibility",
    badge: "DOM Style & Logic",
    objective:
      "Manipulate background colors dynamically or verify voting age eligibility (>= 18).",
    steps: [
      "To change the color, use `document.getElementById('body').style.backgroundColor = 'yellow'`.",
      "For voting eligibility, check `if (age >= 18)` for eligible; in the `else`, alert the remaining years `(18 - age)`.",
    ],
    code: `// Clue for voting logic:
let age = Number(prompt("Enter age:"));

if (age >= 18) {
    // User is eligible
} else {
    let waitYears = 18 - age;
    // Alert how many years left to wait
}`,
    tip: "You can change any CSS style property via JavaScript `.style.propertyName`.",
    path: "Javascript assignments/task3.html",
  },
  task4: {
    title: "Task 4: Smart Calculator & Temperature",
    badge: "Arithmetic & Guard Rules",
    objective:
      "Perform addition, subtraction, multiplication, and safe division (guarded against division by zero).",
    steps: [
      "Get both numbers from the input fields with `Number(...)`.",
      "Check for zero in division: `if (b === 0)` means 'Cannot divide by zero'.",
      "Update the result paragraph's `.innerHTML`.",
    ],
    code: `function div() {
    let a = Number(document.getElementById("num1").value);
    let b = Number(document.getElementById("num2").value);

    // Guard against division by 0:
    if (b === 0) {
        document.getElementById("result").innerHTML = "Cannot divide by zero";
    } else {
        document.getElementById("result").innerHTML = "Result: " + (a / b);
    }
}`,
    tip: "Always handle division by 0 to prevent bugs and infinite loop states.",
    path: "Javascript assignments/task4.html",
  },
  task5: {
    title: "Task 5: Student Grade Evaluator",
    badge: "If-Else-If Ladder",
    objective:
      "Read student marks and display letter grades (A >= 80, B >= 60, C >= 40, Fail < 40).",
    steps: [
      "Take the marks input.",
      "Check the conditions from the top: `if (marks >= 80)` -> A, `else if (marks >= 60)` -> B, etc.",
      "Update the grade text and color.",
    ],
    code: `let marks = Number(document.getElementById("marks").value);

// Clue: Check from highest boundary downwards
if (marks >= 80) {
    // Grade A 🎉
} else if (marks >= 60) {
    // Grade B 👍
} else if (marks >= 40) {
    // Grade C 🙂
} else {
    // Fail ❌
}`,
    tip: "Checking conditions in descending order ensures the highest matching threshold is awarded.",
    path: "Javascript assignments/task5.html",
  },
  "task5-1": {
    title: "Task 5-1: Grade Evaluator Variant",
    badge: "Conditionals",
    objective:
      "Evaluate percentage performance with custom thresholds (90+, 80+, 70+).",
    steps: [
      "Take score via prompt.",
      "Apply stepped conditions: >=90 (A+), >=80 (A), >=70 (B), else (C).",
    ],
    code: `let score = Number(prompt("Enter score:"));
// Apply if (score >= 90) ... else if (score >= 80) ...`,
    tip: "Keep grade boundaries consistent with your assignment requirements.",
    path: "Javascript assignments/task5-1.html",
  },
  "task5-2": {
    title: "Task 5-2: Attendance & Exam Qualification",
    badge: "Compound Conditions",
    objective:
      "Check both marks and attendance percentage to determine exam eligibility.",
    steps: [
      "Verify both conditions using logical AND: `if (marks >= 50 && attendance >= 75)`.",
    ],
    code: `// Clue:
if (marks >= 50 && attendance >= 75) {
    // Pass qualification
}`,
    tip: "`&&` ensures a student must meet BOTH criteria.",
    path: "Javascript assignments/task5-2.html",
  },
  task6: {
    title: "Task 6: Portal Gatekeeper & Credential Check",
    badge: "Logical AND (&&)",
    objective:
      "Grant access only when username matches 'admin' AND password matches 'pass123'.",
    steps: [
      "Prompt for username and password.",
      "Evaluate both simultaneously: `if (username === 'admin' && password === 'pass123')`.",
      "Alert 'Access Granted' or 'Access Denied'.",
    ],
    code: `let username = prompt("Enter username:");
let password = prompt("Enter password:");

// Clue: Both must be true (use &&)
if (username === "admin" && password === "pass123") {
    // Access Granted
} else {
    // Access Denied
}`,
    tip: "Use strict equality `===` so types and values must match exactly.",
    path: "Javascript assignments/task6.html",
  },
  task7: {
    title: "Task 7: Weekend Detector & Age Classifier",
    badge: "Logical OR (||)",
    objective:
      "Check if entered day is Saturday OR Sunday, or categorize age into child/teen/adult/senior.",
    steps: [
      "Use the logical OR operator `||`: the day is either Saturday or Sunday.",
      "Print the relaxation message in the console log.",
    ],
    code: `let day = prompt("Enter day:");

// Clue: Either Saturday OR Sunday (use ||)
if (day === "Saturday" || day === "Sunday") {
    // Weekend message
} else {
    // Weekday message
}`,
    tip: "Using `.toLowerCase()` prevents typos caused by uppercase letters.",
    path: "Javascript assignments/task7.html",
  },
  task8: {
    title: "Task 8: Bill Discount Guard",
    badge: "Logical NOT (!)",
    objective:
      "Verify that total bill is NOT less than $100 using logical NOT (!), then deduct $15 using -=.",
    steps: [
      "Set `const limit = 100;`.",
      "Check the condition: `if (!(bill < limit))` (that is, the bill is 100 or more).",
      "Deduct $15: `bill -= 15;` and alert final total.",
    ],
    code: `const limit = 100;
let bill = Number(prompt("Enter bill amount:"));

// Clue: NOT less than 100
if (!(bill < limit)) {
    bill -= 15; // Apply discount
} else {
    // Regular bill
}`,
    tip: "`!(bill < 100)` means the bill is 100 or greater.",
    path: "Javascript assignments/task8.html",
  },
  task9: {
    title: "Task 9: Ticket Pricing Advisor",
    badge: "Nested Conditions",
    objective:
      "Compute cinema ticket price based on age and student status using nested if/else statements.",
    steps: [
      "Under 12: $5; 65+: $8.",
      "Adults (12-64): inside the `else` block, check a nested `if (isStudent === 'yes')` (student -> $10, else -> $15).",
    ],
    code: `let price;
if (age < 12) {
    price = 5;
} else if (age >= 65) {
    price = 8;
} else {
    // Clue: Nested condition for students
    if (isStudent.toLowerCase() === "yes") {
        price = 10;
    } else {
        price = 15;
    }
}`,
    tip: "Nested conditions help organize multi-tier decision logic.",
    path: "Javascript assignments/task9.html",
  },
  task10: {
    title: "Task 10: Even or Odd Number Classifier",
    badge: "Modulo & Console",
    objective: "Prompt for a number and log whether it is even or odd to the console.",
    steps: [
      "Take a number input from the user.",
      "Evaluate: `if (num % 2 === 0)`.",
      "Print the message in the console.",
    ],
    code: `let num = Number(prompt("Enter number:"));

// Clue: Even numbers have 0 remainder when divided by 2
if (num % 2 === 0) {
    console.log(num + " is Even");
} else {
    console.log(num + " is Odd");
}`,
    tip: "Any integer % 2 returns either 0 (even) or 1 (odd).",
    path: "Javascript assignments/task10.html",
  },
  task11: {
    title: "Task 11: Number Guessing Game",
    badge: "Comparisons",
    objective:
      "Compare user guesses against a secret number (e.g. 7) with 'Too High' and 'Too Low' clues.",
    steps: [
      "Store secret number: `const secret = 7;`.",
      "Compare the user's guess: `guess === secret` (Won), `guess > secret` (Too high), `else` (Too low).",
    ],
    code: `const secret = 7;
let guess = Number(prompt("Guess (1-10):"));

// Clue: Compare guess with secret
if (guess === secret) {
    // Win alert
} else if (guess > secret) {
    // Too high alert
} else {
    // Too low alert
}`,
    tip: "Use `const` for secret numbers that should remain fixed throughout the game.",
    path: "Javascript assignments/task11.html",
  },
  task12: {
    title: "Task 12: Electricity Bill Slabs",
    badge: "Tiered Pricing",
    objective: "Calculate electricity bill across multiple stepped tariff slabs.",
    steps: [
      "First 100 units: $5/unit.",
      "Next 100 units (101-200): (100 * 5) + ((units - 100) * 8).",
      "Above 200 units: (100 * 5) + (100 * 8) + ((units - 200) * 12).",
    ],
    code: `let units = Number(prompt("Enter units:"));
let total = 0;

// Clue for stepped slabs:
if (units <= 100) {
    total = units * 5;
} else if (units <= 200) {
    total = (100 * 5) + ((units - 100) * 8);
} else {
    total = (100 * 5) + (100 * 8) + ((units - 200) * 12);
}`,
    tip: "Each pricing tier only charges for units consumed within its specific boundary.",
    path: "Javascript assignments/task12.html",
  },
  task13: {
    title: "Task 13: ATM & Purchase Gateway",
    badge: "Capstone Simulator",
    objective:
      "Handle PIN authorization, ATM cash withdrawals, and shopping checkout with senior/VIP discounts.",
    steps: [
      "First verify the PIN (5588).",
      "In ATM mode: check `(amt <= balance && amt <= 2000 && amt % 10 === 0)`.",
      "In SHOP mode: check `(age >= 60 || coupon === 'VIP')` for a 15% discount.",
    ],
    code: `// Clues:
// 1. PIN verification: if (pin !== 5588) ...
// 2. ATM check: (amt <= balance && amt <= 2000 && amt % 10 === 0)
// 3. SHOP discount check: if (age >= 60 || coupon === "VIP") ...`,
    tip: "Notice the % 10 === 0 check to ensure cash only dispenses in multiples of $10.",
    path: "Javascript assignments/task13.html",
  },
  task14: {
    title: "Task 14: Cart & Shipping Calculator",
    badge: "Discounts & Shipping",
    objective:
      "Calculate cumulative discounts based on VIP/Gold membership, coupons, and distance delivery fees.",
    steps: [
      "Subtotal = `price * qty`.",
      "Gold (20%), VIP (10%), subtotal >= 200 (+5%).",
      "Coupon SAVEMORE -> deduct $15.",
      "Free shipping if subtotal > 300 or Gold member, else `distance * 2`.",
    ],
    code: `let subtotal = price * qty;
// Clue: calculate discount rate based on membership
// Clue: deduct $15 if coupon === "SAVEMORE"
// Clue: shipping = (subtotal > 300 || member === "GOLD") ? 0 : (distance * 2);`,
    tip: "Calculate discounts on the product subtotal before adding shipping charges.",
    path: "Javascript assignments/task14.html",
  },
  task15: {
    title: "Task 15: Utility Bill Calculator",
    badge: "Commercial Tariffs",
    objective:
      "Calculate commercial vs residential tiered tariffs with surcharges and connection fees.",
    steps: [
      "Residential rates: $5, $8, $12. Commercial rates: $8, $12, $16.",
      "If commercial and units > 500: apply 20% surcharge (`cost *= 1.20`).",
      "Add fixed $50 connection fee.",
    ],
    code: `// Clues:
// 1. Assign rate variables based on customer type
// 2. Calculate 3-tier stepped energy cost
// 3. Apply surcharge if commercial && units > 500
// 4. Add $50 connection fee`,
    tip: "Use arithmetic assignment `*=` to apply percentage surcharges cleanly.",
    path: "Javascript assignments/task15.html",
  },
  task16: {
    title: "Task 16: Leap Year & Century Detector",
    badge: "Logical Rules",
    objective:
      "Verify leap years, century boundaries, and compare input year relative to 2026.",
    steps: [
      "Century check: `year % 100 === 0`.",
      "Leap rule: `(year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0)`.",
      "Era classification: `<2026` (Past), `===2026` (Present), `>2026` (Future).",
    ],
    code: `// Clues:
let isLeap = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
let isCentury = (year % 100 === 0);
// Compare year with 2026 for past, present, or future status`,
    tip: "Years divisible by 100 are only leap years if also divisible by 400 (e.g., 2000 is, 1900 is not).",
    path: "Javascript assignments/task16.html",
  },
  task17: {
    title: "Task 17: Rock Paper Scissors Game",
    badge: "Math.random()",
    objective:
      "Play Rock, Paper, Scissors against random computer choice and track score state.",
    steps: [
      "Choices array: `const options = ['rock', 'paper', 'scissors'];`.",
      "Computer random choice: `options[Math.floor(Math.random() * 3)]`.",
      "Check the win conditions and increment the player/cpu score.",
    ],
    code: `const options = ["rock", "paper", "scissors"];
let cpu = options[Math.floor(Math.random() * 3)];

// Clue:
// 1. Tie: player === cpu
// 2. Win: (rock beats scissors) || (paper beats rock) || (scissors beats paper)
// 3. Loss: otherwise`,
    tip: "`Math.floor(Math.random() * 3)` produces 0, 1, or 2 randomly.",
    path: "Javascript assignments/task17.html",
  },
  task18: {
    title: "Task 18: Temperature & Weather Advisor",
    badge: "Unit Conversions",
    objective:
      "Convert between Celsius and Fahrenheit and issue extreme climate notifications.",
    steps: [
      "Convert to Celsius: `(F - 32) * 5 / 9`.",
      "Check the categories: >=38 (Hot), >=22 (Comfortable), >=5 (Cool), <5 (Freezing).",
    ],
    code: `// Clue:
let c = (scale === "F") ? (temp - 32) * 5 / 9 : temp;

// Apply if-else-if for >= 38, >= 22, >= 5, and else (Freezing)`,
    tip: "`.toFixed(1)` keeps numbers cleanly rounded to one decimal place.",
    path: "Javascript assignments/task18.html",
  },
  task19: {
    title: "Task 19: Grade & GPA Calculator",
    badge: "Multi-Subject Logic",
    objective:
      "Calculate average marks across Math, Science, and English with distinction checks.",
    steps: [
      "Calculate the average: `(m + s + e) / 3`.",
      "First check the individual subject fail condition: `if (m < 40 || s < 40 || e < 40)`.",
      "When passed, assign Distinction (>=90), B (>=80), C (>=70) according to the average.",
    ],
    code: `let avg = (m + s + e) / 3;

// Clue:
// 1. Check if any subject < 40 (Fail)
// 2. Else check average >= 90 (Grade A), >= 80 (Grade B), >= 70 (Grade C)`,
    tip: "Check minimum passing marks for each subject before calculating the overall average.",
    path: "Javascript assignments/task19.html",
  },
  task20: {
    title: "Task 20: Salary Tax Calculator",
    badge: "Tax Brackets",
    objective:
      "Calculate net monthly pay with regional taxes, high income surcharges, and deductions.",
    steps: [
      "Check the region (US or EU) and the gross salary slabs to work out the tax rate.",
      "If the gross is over 10,000, add +0.03 (surcharge) to the tax rate.",
      "Formula: `Net = Gross - (Gross * TaxRate) - 120 (Insurance)`.",
    ],
    code: `// Clues:
// 1. Set taxRate based on region ('US' vs 'EU') and salary slabs
// 2. If gross > 10000, add 0.03 surcharge to taxRate
// 3. netSalary = gross - (gross * taxRate) - 120;`,
    tip: "Apply tax percentage to the gross amount first, then subtract fixed deductions.",
    path: "Javascript assignments/task20.html",
  },
  task21: {
    title: "Task 21: Smart Logical Gateway Challenge",
    badge: "Full Capstone Challenge",
    objective:
      "Interactive simulator challenge handling PIN authorization, ATM simulation, and checkout discounts.",
    steps: [
      "Verify PIN 5588; if it is wrong, show the lockout status.",
      "Handle the ATM and Shopping branches separately.",
      "Dynamically update the DOM screen element's text and color.",
    ],
    code: `// Clues:
// 1. Verify PIN === 5588
// 2. Branch for 'ATM' vs 'SHOP'
// 3. Update document.getElementById("display").innerHTML with formatted receipt`,
    tip: "This capstone brings together variables, operators, condition branches, and DOM updates!",
    path: "Javascript assignments/task21.html",
  },
  // ---- ADVANCE assignments (the JS Notes' 10 advanced topics) ----
  "advance-01-callback-formatter": {
    title: "Advance 01: Callback Formatter",
    badge: "Advanced Functions — Callbacks",
    objective:
      "Build a higher-order function that takes a name together with a callback function — and show messages made by two different formatter callbacks (formal, friendly).",
    steps: [
      "Write a function `processName(name, callback)` that calls the callback and shows its result on the page.",
      "Create two callback functions — each formats the name in its own style.",
      "Each button passes its own callback: `processName(name, formalStyle)`.",
    ],
    code: `function processName(name, formatter) {
  output.textContent = formatter(name);
}
function formalStyle(n) { return 'Assalam-o-Alaikum, Mr. ' + n; }`,
    tip: "A callback is a function that is passed as an argument to another function and is called later.",
    path: "Javascript assignments/advance-01-callback-formatter.html",
  },
  "advance-02-closure-counters": {
    title: "Advance 02: Closure Counters",
    badge: "Advanced Functions — Closures",
    objective:
      "Build a counter factory — the inner variable stays private thanks to the closure, and every counter keeps its own separate count.",
    steps: [
      "Keep a `count` variable inside the `makeCounter()` function — it cannot be accessed from outside.",
      "Return an object with `add()` and `reset()` methods that use that same `count`.",
      "Call the factory twice to create two independent counters.",
    ],
    code: `function makeCounter() {
  let count = 0; // private — closure
  return { add() { count++; }, reset() { count = 0; } };
}
const apples = makeCounter();`,
    tip: "Closure means: the inner function remembers the outer function's variable even after the outer function has finished.",
    path: "Javascript assignments/advance-02-closure-counters.html",
  },
  "advance-03-object-methods": {
    title: "Advance 03: Student Object Methods",
    badge: "Advanced Objects — Object Methods",
    objective:
      "Create a student object with methods inside it — totalMarks() and grade() — that read their own properties through `this`.",
    steps: [
      "Keep the data properties (name, marks) and the methods together in the object.",
      "Inside a method, write `this.marks` for another property and `this.totalMarks()` for another method.",
      "On button click, show a card with the methods' results written in it.",
    ],
    code: `const student = {
  marks: { html: 85, css: 90 },
  total() { return this.marks.html + this.marks.css; }
};
student.total();`,
    tip: "Inside a method, `this` refers to the very object the method was called on.",
    path: "Javascript assignments/advance-03-object-methods.html",
  },
  "advance-04-destructuring-spread": {
    title: "Advance 04: Destructuring & Spread",
    badge: "Advanced Objects — Destructuring, Spread",
    objective:
      "Show object/array destructuring (with renaming and default values) and merging objects with the spread operator.",
    steps: [
      "Object destructuring: `const { title, teacher: instructor, fees = 'Rs 5,000' } = course;` — renaming and a default value together.",
      "In array destructuring, separate the remaining items with `...rest`.",
      "Merge two objects with `{ ...a, ...b }` — a later key overrides the earlier one.",
    ],
    code: `const { title, level } = course;
const profile = { ...student, ...extra };
const [first, ...rest] = colors;`,
    tip: "Spread makes a copy — the original object/array does not change; always check this.",
    path: "Javascript assignments/advance-04-destructuring-spread.html",
  },
  "advance-05-student-class": {
    title: "Advance 05: Student Class",
    badge: "Classes — class, constructor",
    objective:
      "Create a Student class — the constructor sets name/marks and a grade() method reports the grade; add new students from a form and show them as cards.",
    steps: [
      "Write `class Student`, and in `constructor(name, marks)` set `this.name = name` and so on.",
      "Keep a `grade()` method inside the class that returns the grade from the marks.",
      "On every add, create an object with `new Student(...)`, put it in the array and render the list again.",
    ],
    code: `class Student {
  constructor(name, marks) { this.name = name; this.marks = marks; }
  grade() { return this.marks >= 80 ? 'A' : 'B'; }
}
const s = new Student('Faiz', 88);`,
    tip: "A class is a template — `new` creates a fresh object from that template every time.",
    path: "Javascript assignments/advance-05-student-class.html",
  },
  "advance-06-class-inheritance": {
    title: "Advance 06: Class Inheritance",
    badge: "Classes — extends, super",
    objective:
      "Create Student and Teacher child classes from a Person parent class — demo extends, super() and method overriding.",
    steps: [
      "Keep the common properties (name, city) and a `describe()` method in the parent class `Person`.",
      "In the child class write `extends Person` and call `super(name, city)` on the first line of the constructor.",
      "The child's `describe()` calls the parent's through `super.describe()` and adds its own extra line.",
    ],
    code: `class Student extends Person {
  constructor(name, city, course) {
    super(name, city);
    this.course = course;
  }
}`,
    tip: "super() must always be the very first line of the child constructor, otherwise an error occurs.",
    path: "Javascript assignments/advance-06-class-inheritance.html",
  },
  "advance-07-modules-math": {
    title: "Advance 07: Modules — Named Exports",
    badge: "Modules — import, export",
    objective:
      "Create a math module that named-exports add and multiply, and have the main code import them to run a calculator.",
    steps: [
      "In the module file, write `export` before each function: `export function add(a, b) { ... }`.",
      "In the main file, bring in only the functions you need with `import { add, multiply } from './math.js'`.",
      "Call the imported functions on button clicks and show the result.",
    ],
    code: `// math.js
export function add(a, b) { return a + b; }
// main.js
import { add } from './math.js';
add(20, 5); // 25`,
    tip: "Named exports are imported with {} and the name must be exactly the same as it was exported.",
    path: "Javascript assignments/advance-07-modules-math.html",
  },
  "advance-08-modules-greet": {
    title: "Advance 08: Modules — Default Export",
    badge: "Modules — default & named exports",
    objective:
      "Create a greet module with one default export (greet) and one named export (shout) — import and run both.",
    steps: [
      "Send the module's main function out with `export default` — a module has only one default export.",
      "Named-export the remaining functions with a plain `export function`.",
      "Import line: `import greet, { shout } from './greet.js'` — the default without {}, the named one with {}.",
    ],
    code: `// greet.js
export default function greet(n) { return 'Hello ' + n; }
export function shout(t) { return t.toUpperCase(); }
// main.js
import greet, { shout } from './greet.js';`,
    tip: "When importing a default export you can choose any name; to rename a named import, use `as`.",
    path: "Javascript assignments/advance-08-modules-greet.html",
  },
  "advance-09-typed-array-marks": {
    title: "Advance 09: Uint8Array Marks",
    badge: "Typed Arrays — Uint8Array",
    objective:
      "Store the marks of 3 subjects in a Uint8Array, work out the total/average, and also show the overflow (wrap) behavior by storing 300.",
    steps: [
      "Create a fixed-size typed array with `new Uint8Array(3)`.",
      "Store each input's value at its own index with `marks[i] = Number(...)`.",
      "Work out the total with `marks.reduce(...)`; then assign 300 and see the value become 44 (300 − 256).",
    ],
    code: `const marks = new Uint8Array(3);
marks[0] = 85;
marks[0] = 300; // becomes 44 — a byte only holds 0-255
const total = marks.reduce((s, v) => s + v, 0);`,
    tip: "Every Uint8Array value is one byte (0–255) — that is why it uses little memory and is used a lot in games and images.",
    path: "Javascript assignments/advance-09-typed-array-marks.html",
  },
  "advance-10-rgb-mixer": {
    title: "Advance 10: RGB Mixer — Uint8ClampedArray",
    badge: "Typed Arrays — Uint8ClampedArray",
    objective:
      "Store the R, G, B values in a Uint8ClampedArray and build a color from them — a value above 255 clamps and stops at 255 instead of wrapping.",
    steps: [
      "Create `new Uint8ClampedArray(3)` — index 0 = R, 1 = G, 2 = B.",
      "Put the three inputs' values into the array, build an `rgb(r, g, b)` string and set the preview box's background.",
      "Type 999 and −50 and check the stored values — clamping stops them at 255/0.",
    ],
    code: `const rgb = new Uint8ClampedArray(3);
rgb[0] = 999; // 255 — clamp
rgb[1] = -50; // 0 — clamp
box.style.background = 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')';`,
    tip: "Uint8Array wraps, Uint8ClampedArray clamps — for colors, clamping is the right behavior.",
    path: "Javascript assignments/advance-10-rgb-mixer.html",
  },
  "advance-11-dom-navigation": {
    title: "Advance 11: DOM Navigation",
    badge: "DOM Navigation — parent, children, siblings",
    objective:
      "In a nested menu, click an item and show its parentElement and both siblings, with their details.",
    steps: [
      "On click, grab the actual item with `e.target.closest('li')`.",
      "Read `li.parentElement`, `li.nextElementSibling`, `li.previousElementSibling`.",
      "Make the parent clear by giving it an amber outline.",
    ],
    code: `const li = e.target.closest('li');
li.parentElement;        // parent ul
li.nextElementSibling;   // next sibling (or null)
li.previousElementSibling; // previous sibling (or null)`,
    tip: "children gives only element nodes, while childNodes also includes text nodes — for navigation, the element properties are best.",
    path: "Javascript assignments/advance-11-dom-navigation.html",
  },
  "advance-12-table-navigator": {
    title: "Advance 12: Table Row Navigator",
    badge: "DOM Navigation — Moving with Siblings",
    objective:
      "Move the table's selected row up and down with previousElementSibling / nextElementSibling.",
    steps: [
      "On row click, select it and remove the old selection.",
      "Up button: if `selected.previousElementSibling` exists, select it; otherwise show a 'first row' message.",
      "On the first row the previous sibling, and on the last row the next sibling, is null — show a clear message there.",
    ],
    code: `function moveDown() {
  const next = selected.nextElementSibling;
  if (next) selectRow(next);
  else info.textContent = 'This is the last row — next is null';
}`,
    tip: "The first row's previousElementSibling and the last row's nextElementSibling are always null — checking first is essential.",
    path: "Javascript assignments/advance-12-table-navigator.html",
  },
  "advance-13-window-info": {
    title: "Advance 13: Window Info Dashboard",
    badge: "Window Object — location, navigator",
    objective:
      "Show live information from the window object — innerWidth/innerHeight, screen size, location and navigator — in one dashboard.",
    steps: [
      "Read the current window size with `window.innerWidth` and `window.innerHeight`.",
      "Show `window.location.href` and `window.navigator.language`.",
      "Update the dashboard automatically on the `resize` event — try making the window smaller and bigger.",
    ],
    code: `window.innerWidth;       // the window's width
window.location.href;    // the page's address
window.navigator.onLine; // whether the internet is available
window.addEventListener('resize', update);`,
    tip: "window is the biggest object — document, location and history all live inside it, which is why writing window. is usually not necessary.",
    path: "Javascript assignments/advance-13-window-info.html",
  },
  "advance-14-window-scroll": {
    title: "Advance 14: Window Scroll Tools",
    badge: "Window Object — scrollTo, scrollBy",
    objective:
      "On a long page, scroll a little down with scrollBy, go to the very top with scrollTo, and show the live scrollY on the scroll event.",
    steps: [
      "`window.scrollBy({ top: 400, behavior: 'smooth' })` — 400px down from the current position.",
      "`window.scrollTo({ top: 0 })` — straight to the very top.",
      "In the `scroll` event listener, read `window.scrollY` and update the status bar.",
    ],
    code: `window.scrollBy({ top: 400, behavior: 'smooth' });
window.scrollTo({ top: 0, behavior: 'smooth' });
window.addEventListener('scroll', () => showY(window.scrollY));`,
    tip: "scrollBy is relative (from where you are), scrollTo is absolute (counted from the start of the page).",
    path: "Javascript assignments/advance-14-window-scroll.html",
  },
  "advance-15-storage-notes": {
    title: "Advance 15: Storage Notes",
    badge: "Web APIs — Local & Session Storage",
    objective:
      "Save/load/remove a note in localStorage, and count this session's visits with sessionStorage to show the difference between the two.",
    steps: [
      "Save: `localStorage.setItem('stc-note', text)` — Load: `localStorage.getItem('stc-note')`.",
      "To remove: `localStorage.removeItem('stc-note')`.",
      "Session counter: on every load, read the `sessionStorage` value, add +1 and store it back.",
    ],
    code: `localStorage.setItem('note', 'my note');
localStorage.getItem('note');
sessionStorage.setItem('visits', count);`,
    tip: "localStorage survives closing the browser; sessionStorage ends as soon as the tab closes — that is the real difference between the two.",
    path: "Javascript assignments/advance-15-storage-notes.html",
  },
  "advance-16-fetch-users": {
    title: "Advance 16: Fetch API — Users List",
    badge: "Web APIs — Fetch API",
    objective:
      "Fetch users from the JSONPlaceholder API with fetch(), parse the JSON through a .then() chain, build the list — and handle network errors with .catch().",
    steps: [
      "`fetch(url)` returns a Promise — in the first `.then()`, return `response.json()`.",
      "In the second `.then()`, loop over the users array and build the cards.",
      "Always keep a `.catch()` at the end, so if there is no internet the user gets a clear message.",
    ],
    code: `fetch('https://jsonplaceholder.typicode.com/users')
  .then(res => res.json())
  .then(users => render(users))
  .catch(err => showError(err.message));`,
    tip: "fetch's first .then only gives the response — the actual data always arrives in the .then after response.json().",
    path: "Javascript assignments/advance-16-fetch-users.html",
  },
  "advance-17-timer-stopwatch": {
    title: "Advance 17: Stopwatch — Timers",
    badge: "Async JavaScript — setTimeout, setInterval",
    objective:
      "Run a stopwatch with setInterval (with Start/Stop/Reset) and show a message after 3 seconds with setTimeout.",
    steps: [
      "On Start: `timerId = setInterval(tick, 1000)` — increase the time every 1 second and update the screen.",
      "On Stop: `clearInterval(timerId)` — remembering the id is essential.",
      "The setTimeout function runs once, after the given delay (3000ms).",
    ],
    code: `const id = setInterval(tick, 1000); // repeatedly
clearInterval(id);                 // to stop it
setTimeout(showMsg, 3000);         // once, after 3s`,
    tip: "Always save setInterval's id — without the id it cannot be stopped.",
    path: "Javascript assignments/advance-17-timer-stopwatch.html",
  },
  "advance-18-promise-async": {
    title: "Advance 18: Promises & async/await",
    badge: "Async JavaScript — Promises, async/await",
    objective:
      "Load the same data first with .then()/.catch() and then with async/await + try/catch, and also show a promise that rejects.",
    steps: [
      "Create `new Promise((resolve, reject) => ...)` — call resolve(data) after a setTimeout.",
      "Method 1: `fetchData().then(show).catch(showError)`.",
      "Method 2: inside an `async function`, keep `const data = await fetchData()` in a try/catch.",
    ],
    code: `async function load() {
  try {
    const data = await fetchStudentData();
    show(data);
  } catch (err) { showError(err.message); }
}`,
    tip: "await only works inside an async function, and it pauses the function there to wait for the promise's answer.",
    path: "Javascript assignments/advance-18-promise-async.html",
  },
  "advance-19-jquery-effects": {
    title: "Advance 19: jQuery Effects",
    badge: "jQuery Basics — Selectors, Events, Effects",
    objective:
      "With jQuery, hide/show/fadeToggle/slideToggle a box.",
    steps: [
      "Add the jQuery CDN script in the page's head and write the code inside `$(document).ready(...)`.",
      "Selector: `$('#box')` — the short form of vanilla JS's getElementById.",
      "Click events: `$('#bHide').click(function () { $('#box').hide(500); })` — the number is the animation time (ms).",
    ],
    code: `$('#box').hide(500);
$('#box').fadeToggle(600);
$('#box').slideToggle(600);`,
    tip: "jQuery's $ selector is like CSS: #id, .class, tag — all three work.",
    path: "Javascript assignments/advance-19-jquery-effects.html",
  },
  "advance-20-jquery-list": {
    title: "Advance 20: jQuery To-Do List",
    badge: "jQuery Basics — DOM Manipulation",
    objective:
      "Build a to-do list with jQuery: add items with .append(), handle clicks on new items through delegation, and mark them done with .toggleClass().",
    steps: [
      "New item: create `$('<li></li>').text(text)`, add it with `$('#list').append(li)`, then show it with `.fadeIn()`.",
      "For clicks use `$('#list').on('click', 'li', ...)` — thanks to delegation, clicks work on new items too.",
      "When an item is clicked, mark it done/undone with `$(this).toggleClass('done')`.",
    ],
    code: `$('#list').append($('<li>').text(text));
$('#list').on('click', 'li', function () {
  $(this).toggleClass('done');
});`,
    tip: "Elements created later do not take a direct .click() — .on() delegation on the parent is the correct approach.",
    path: "Javascript assignments/advance-20-jquery-list.html",
  },
  "advance-21-student-manager": {
    title: "Advance 21: Student Manager App",
    badge: "Classes + Web APIs — localStorage",
    objective:
      "Combine a Student class with localStorage to build a small app: add/delete students, and save the list to storage on every change so a refresh does not lose the data.",
    steps: [
      "Keep a `class Student`; a new student is created with `new Student(name, course)` and saved in the list as a plain object.",
      "After every add/delete, call `localStorage.setItem(key, JSON.stringify(students))`.",
      "On page load, bring the list back with `JSON.parse(localStorage.getItem(key))` — inside a try/catch.",
    ],
    code: `class Student {
  constructor(name, course) { this.name = name; this.course = course; }
}
localStorage.setItem('students', JSON.stringify(students));`,
    tip: "localStorage only stores strings — objects travel in and out only through JSON.stringify/parse.",
    path: "Javascript assignments/advance-21-student-manager.html",
  },
  "advance-22-live-directory": {
    title: "Advance 22: Live User Directory",
    badge: "Async + Web APIs — fetch, search filter",
    objective:
      "Fetch users with async/await, build cards, and live-filter the list from a search box — all three in one page.",
    steps: [
      "In `async function loadDirectory()`, write `await fetch(...)` and `await response.json()`, inside a try/catch.",
      "Keep the fetched users in an array so searching does not fetch again.",
      "On the search input's `input` event, `.filter()` the array and rebuild the cards.",
    ],
    code: `async function loadDirectory() {
  const res = await fetch(url);
  allUsers = await res.json();
  renderUsers();
}
const filtered = allUsers.filter(u => u.name.toLowerCase().includes(q));`,
    tip: "Fetch the data once and keep it — always run search/filter on that local array, not a network call on every keypress.",
    path: "Javascript assignments/advance-22-live-directory.html",
  },
  "advance-23-library-modules": {
    title: "Advance 23: Library App — Module Class",
    badge: "Modules + Classes — export class",
    objective:
      "Export a Book class from a module and have the main code import it to run a library app — new books are added from a form.",
    steps: [
      "In the module file write `export class Book { ... }` — a class can be exported too.",
      "In the main code, bring the class in with `import { Book } from './book.js'`.",
      "Each book is created with `new Book(title, author)` and written on its card through the `describe()` method.",
    ],
    code: `// book.js
export class Book {
  constructor(t, a) { this.title = t; this.author = a; }
  describe() { return this.title + ' — ' + this.author; }
}
// main.js
import { Book } from './book.js';`,
    tip: "Exporting a class is just like exporting a function — the importer creates objects with `new`.",
    path: "Javascript assignments/advance-23-library-modules.html",
  },
  "advance-24-task-runner": {
    title: "Advance 24: Task Runner",
    badge: "Advanced Functions + Async — callback chain",
    objective:
      "Run 3 async jobs in a line: each job calls a callback after a setTimeout, and the callback starts the next job — with a progress bar.",
    steps: [
      "Keep an array of tasks — each task's name and delay.",
      "`runTask(index, doneCallback)`: inside the setTimeout, finish the job, advance the progress bar and call `doneCallback()`.",
      "Keep a `next()` function that increases the index and runs the next task — when the index runs out, write 'all done'.",
    ],
    code: `function runTask(i, done) {
  setTimeout(() => { bar.style.width = ((i + 1) / tasks.length * 100) + '%'; done(); }, tasks[i].delay);
}
function next() { if (index < tasks.length) runTask(index++, next); }`,
    tip: "The callback chain is the very foundation Promises and async/await were later built on — understand this first and the rest feels easy.",
    path: "Javascript assignments/advance-24-task-runner.html",
  },
};

// Ordered keys for the hint modal's task selector (same order as the
// original site's dropdown).
export const JS_HINT_KEYS = Object.keys(JS_HINTS);

// Maps a catalog JS task to its hint key, mirroring the original site's
// getJsHintKey(): the file base name is the key.
export function hintKeyForTask(path: string): string {
  const base = path.split("/").pop()?.replace(/\.html$/i, "") ?? "task1";
  return base in JS_HINTS ? base : "task1";
}
