let currentDisplay = "0";
let fullExpression = "";
let firstOperand = null;
let operator = null;
let waitingForSecondOperand = false;

function updateDisplay() {
  const display = document.getElementById("display");
  // Prefer to show the full expression if it's meaningful, otherwise show the current value
  display.textContent = fullExpression || currentDisplay;
}

function appendNumber(number) {
  if (waitingForSecondOperand) {
    // starting a new operand
    currentDisplay = number;
    waitingForSecondOperand = false;
  } else {
    if (currentDisplay === "0" && number !== ".") {
      currentDisplay = number;
    } else {
      currentDisplay = currentDisplay + number;
    }
  }

  // Keep fullExpression in sync but avoid duplicating when starting second operand
  if (operator && !waitingForSecondOperand) {
    // we already have "firstOperand operator ", append number to expression
    if (!fullExpression.includes(operator + " " + currentDisplay)) {
      // rebuild expression to avoid duplicates
      fullExpression = `${firstOperand} ${operator} ${currentDisplay}`;
    } else {
      fullExpression = `${firstOperand} ${operator} ${currentDisplay}`;
    }
  } else if (!operator) {
    fullExpression = currentDisplay;
  }

  updateDisplay();
}

function appendOperator(nextOperator) {
  const inputValue = parseFloat(currentDisplay);

  if (firstOperand === null) {
    firstOperand = inputValue;
  } else if (operator && !waitingForSecondOperand) {
    // compute intermediate result for chaining (e.g. 2 + 3 + 4)
    const result = performCalculation(firstOperand, inputValue, operator);
    firstOperand = result;
    currentDisplay = String(result);
  }

  waitingForSecondOperand = true;
  operator = nextOperator;

  // build expression shown to user
  fullExpression = `${firstOperand} ${operator} `;
  updateDisplay();
}

function performCalculation(first, second, operator) {
  switch (operator) {
    case "+":
      return first + second;
    case "-":
      return first - second;
    case "*":
      return first * second;
    case "/":
      // guard division by zero
      return second === 0 ? "∞" : first / second;
    default:
      return second;
  }
}

function clearDisplay() {
  currentDisplay = "0";
  fullExpression = "";
  firstOperand = null;
  operator = null;
  waitingForSecondOperand = false;

  const display = document.getElementById("display");
  display.classList.remove("rainbow-text");
  display.classList.remove("shake");

  updateDisplay();
}

function calculate() {
  const inputValue = parseFloat(currentDisplay);
  const display = document.getElementById("display");

  // If we don't have both operands and an operator, nothing to compute
  if (firstOperand === null || operator === null || waitingForSecondOperand) {
    // showHelloWorld was used as an "error" display — keep it as an optional Easter egg,
    // but only call it when there's truly nothing to compute.
    showHelloWorld();
    return;
  }

  // Perform actual calculation
  const result = performCalculation(firstOperand, inputValue, operator);

  // Build a readable full expression like "2 + 3 = 5"
  fullExpression = `${firstOperand} ${operator} ${inputValue} = ${result}`;

  // Update current display to be the result (so further ops chain)
  currentDisplay = String(result);

  // Reset chaining state: keep result as the firstOperand so user can continue calculations
  firstOperand = typeof result === "number" ? result : null;
  operator = null;
  waitingForSecondOperand = false;

  // Update styles if previously set
  display.classList.remove("rainbow-text");
  updateDisplay();
}

function showHelloWorld() {
  const display = document.getElementById("display");
  fullExpression = "HELLO WORLD";
  currentDisplay = "HELLO WORLD";

  display.classList.add("rainbow-text");

  firstOperand = null;
  operator = null;
  waitingForSecondOperand = false;

  updateDisplay();

  setTimeout(() => {
    playConfetti();
  }, 500);
}

function playConfetti() {
  console.log("🎉 HELLO WORLD! 🎉");
}

document.addEventListener("keydown", function (event) {
  const key = event.key;

  if (key >= "0" && key <= "9") {
    appendNumber(key);
  } else if (key === ".") {
    appendNumber(".");
  } else if (key === "+" || key === "-" || key === "*" || key === "/") {
    appendOperator(key);
  } else if (key === "Enter" || key === "=") {
    calculate();
  } else if (key === "Escape" || key === "c" || key === "C") {
    clearDisplay();
  }
});

updateDisplay();
