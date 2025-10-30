let currentDisplay = '0';
let fullExpression = '';
let firstOperand = null;
let operator = null;
let waitingForSecondOperand = false;

function updateDisplay() {
    const display = document.getElementById('display');
    display.textContent = fullExpression || currentDisplay;
}

function appendNumber(number) {
    // Prevent multiple decimal points
    if (number === '.' && currentDisplay.includes('.')) {
        return;
    }
    
    // Limit display length
    if (currentDisplay.replace('.', '').length >= 10) {
        return;
    }
    
    if (waitingForSecondOperand) {
        currentDisplay = number;
        fullExpression += number;
        waitingForSecondOperand = false;
    } else {
        if (currentDisplay === '0' && number !== '.') {
            currentDisplay = number;
            fullExpression = number;
        } else {
            currentDisplay = currentDisplay + number;
            fullExpression += number;
        }
    }
    updateDisplay();
}

function appendOperator(nextOperator) {
    // Reset if coming from HELLO WORLD state
    if (fullExpression === 'HELLO WORLD') {
        clearDisplay();
        return;
    }
    
    const inputValue = parseFloat(currentDisplay);

    // Handle consecutive operators by replacing the previous one
    if (operator && waitingForSecondOperand) {
        fullExpression = fullExpression.slice(0, -3) + ' ' + nextOperator + ' ';
        operator = nextOperator;
        updateDisplay();
        return;
    }

    if (firstOperand === null) {
        firstOperand = inputValue;
    } else if (operator) {
        const result = performCalculation(firstOperand, inputValue, operator);
        
        // Handle division by zero
        if (result === Infinity || isNaN(result)) {
            showError("Cannot divide by zero");
            return;
        }
        
        currentDisplay = String(result);
        firstOperand = result;
    }

    waitingForSecondOperand = true;
    operator = nextOperator;
    
    fullExpression += ' ' + nextOperator + ' ';
    updateDisplay();
}

function performCalculation(first, second, operator) {
    switch (operator) {
        case '+':
            return first + second;
        case '-':
            return first - second;
        case '*':
            return first * second;
        case '/':
            // Check for division by zero
            if (second === 0) {
                return Infinity;
            }
            return first / second;
        default:
            return second;
    }
}

function clearDisplay() {
    currentDisplay = '0';
    fullExpression = '';
    firstOperand = null;
    operator = null;
    waitingForSecondOperand = false;
    
    const display = document.getElementById('display');
    display.classList.remove('rainbow-text');
    display.classList.remove('shake');
    display.classList.remove('error');
    
    updateDisplay();
}

function calculate() {
    // Don't calculate if we're in HELLO WORLD state
    if (fullExpression === 'HELLO WORLD') {
        clearDisplay();
        return;
    }
    
    const inputValue = parseFloat(currentDisplay);

    if (firstOperand === null || operator === null) {
        // Instead of showing HELLO WORLD for missing operator, just keep display
        // Or show a brief error
        showError("Enter an operation first");
        return;
    }

    const result = performCalculation(firstOperand, inputValue, operator);
    
    // Handle division by zero in calculation
    if (result === Infinity || isNaN(result)) {
        showError("Cannot divide by zero");
        return;
    }
    
    // Show actual calculation result
    currentDisplay = String(result);
    fullExpression = String(result);
    
    // Reset calculation state but keep result for next operation
    firstOperand = parseFloat(result);
    waitingForSecondOperand = true;
    
    updateDisplay();
}

// New function to show errors
function showError(message) {
    const display = document.getElementById('display');
    fullExpression = message;
    currentDisplay = '0';
    
    display.classList.add('error');
    display.classList.remove('rainbow-text');
    
    // Reset calculation state
    firstOperand = null;
    operator = null;
    waitingForSecondOperand = false;
    
    updateDisplay();
    
    // Clear error after 2 seconds
    setTimeout(() => {
        if (fullExpression === message) {
            clearDisplay();
        }
    }, 2000);
}

function showHelloWorld() {
    const display = document.getElementById('display');
    fullExpression = 'HELLO WORLD';
    currentDisplay = 'HELLO WORLD';
    
    display.classList.add('rainbow-text');
    display.classList.remove('error');
    
    firstOperand = null;
    operator = null;
    waitingForSecondOperand = false;
    
    updateDisplay();
    
    setTimeout(() => {
        playConfetti();
    }, 500);
}

function playConfetti() {
    console.log('🎉 HELLO WORLD! 🎉');
}

// Add backspace functionality
function backspace() {
    if (fullExpression === 'HELLO WORLD') {
        clearDisplay();
        return;
    }
    
    if (currentDisplay.length > 1) {
        currentDisplay = currentDisplay.slice(0, -1);
        fullExpression = fullExpression.slice(0, -1);
    } else {
        currentDisplay = '0';
        fullExpression = '';
    }
    updateDisplay();
}

// Add toggle sign functionality
function toggleSign() {
    if (currentDisplay !== '0' && currentDisplay !== 'HELLO WORLD') {
        if (currentDisplay.startsWith('-')) {
            currentDisplay = currentDisplay.slice(1);
            fullExpression = fullExpression.replace('-' + currentDisplay, currentDisplay);
        } else {
            currentDisplay = '-' + currentDisplay;
            fullExpression = fullExpression.replace(currentDisplay.slice(1), currentDisplay);
        }
        updateDisplay();
    }
}

document.addEventListener('keydown', function(event) {
    const key = event.key;
    
    // Prevent default behavior for calculator keys
    if ((key >= '0' && key <= '9') || 
        key === '.' || 
        key === '+' || key === '-' || key === '*' || key === '/' ||
        key === 'Enter' || key === '=' || 
        key === 'Escape' || key === 'c' || key === 'C' ||
        key === 'Backspace') {
        event.preventDefault();
    }
    
    if (key >= '0' && key <= '9') {
        appendNumber(key);
    } else if (key === '.') {
        appendNumber('.');
    } else if (key === '+' || key === '*' || key === '/') {
        appendOperator(key);
    } else if (key === '-') {
        // Handle minus as operator or negative number
        if (waitingForSecondOperand || currentDisplay === '0') {
            appendOperator(key);
        } else {
            toggleSign();
        }
    } else if (key === 'Enter' || key === '=') {
        calculate();
    } else if (key === 'Escape' || key === 'c' || key === 'C') {
        clearDisplay();
    } else if (key === 'Backspace') {
        backspace();
    }
});

updateDisplay();
