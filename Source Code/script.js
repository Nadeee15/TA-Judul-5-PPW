let currentInput = "0";
let expression = "";
let resultShown = false;
let memory = 0;
const maxHistory = 5;
const history = [];

const mainDisplay = document.getElementById("mainDisplay");
const expressionDisplay = document.getElementById("expressionDisplay");
const memoryIndicator = document.getElementById("memoryIndicator");
const historyList = document.getElementById("historyList");

function updateDisplay() {
  mainDisplay.value = currentInput;
  expressionDisplay.textContent = expression;
  memoryIndicator.textContent = memory !== 0 ? "M" : "";
}

function appendDigit(digit) {
  if (currentInput === "Error") currentInput = "0";
  if (resultShown) {
    currentInput = digit;
    resultShown = false;
  } else {
    if (currentInput === "0") {
      currentInput = digit;
    } else {
      currentInput += digit;
    }
  }
  updateDisplay();
}

function appendDecimal() {
  if (currentInput === "Error" || resultShown) {
    currentInput = "0";
    resultShown = false;
  }
  if (!currentInput.includes(".")) {
    currentInput += ".";
    updateDisplay();
  }
}

function setOperator(op) {
  if (currentInput === "Error") return;

  if (resultShown) {
    expression = currentInput + " " + op + " ";
    resultShown = false;
    currentInput = "0";
  } else {
    if (expression === "") {
      expression = currentInput + " " + op + " ";
    } else {
      if (/[\+\-\×\÷]\s$/.test(expression) && currentInput === "0") {
        expression = expression.slice(0, -2) + op + " ";
      } else {
        expression += currentInput + " " + op + " ";
      }
    }
    currentInput = "0";
  }
  updateDisplay();
}

function clearAll() {
  currentInput = "0";
  expression = "";
  resultShown = false;
  updateDisplay();
}

function clearEntry() {
  currentInput = "0";
  resultShown = false;
  updateDisplay();
}

function addHistory(item) {
  history.unshift(item);
  if (history.length > maxHistory) {
    history.pop();
  }
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = history
    .map(h => `<li>${h}</li>`)
    .join("");
}

function calculate() {
  if (currentInput === "Error") return;

  let fullExpression = expression + currentInput;
  if (fullExpression.trim() === "") return;

  let jsExpression = fullExpression
    .replace(/×/g, "*")
    .replace(/÷/g, "/");

  try {
    let result = Function('"use strict";return (' + jsExpression + ")")();
    if (!isFinite(result)) {
      currentInput = "Error";
    } else {
      if (typeof result === "number") {
        result = Math.round((result + Number.EPSILON) * 1e10) / 1e10;
      }
      currentInput = result.toString();
      addHistory(fullExpression + " = " + currentInput);
    }
  } catch (e) {
    currentInput = "Error";
  }

  expression = "";
  resultShown = true;
  updateDisplay();
}

function memoryAdd() {
  let value = parseFloat(currentInput);
  if (!isNaN(value)) {
    memory += value;
    updateDisplay();
  }
}

function memorySubtract() {
  let value = parseFloat(currentInput);
  if (!isNaN(value)) {
    memory -= value;
    updateDisplay();
  }
}

function memoryRecall() {
  currentInput = memory.toString();
  resultShown = false;
  updateDisplay();
}

function memoryClear() {
  memory = 0;
  updateDisplay();
}

document.querySelectorAll("button[data-digit]").forEach(btn => {
  btn.addEventListener("click", () => appendDigit(btn.dataset.digit));
});

document.querySelectorAll("button[data-operator]").forEach(btn => {
  btn.addEventListener("click", () => setOperator(btn.dataset.operator));
});

document.querySelectorAll("button[data-action]").forEach(btn => {
  btn.addEventListener("click", () => {
    const action = btn.dataset.action;
    if (action === "C") clearAll();
    else if (action === "CE") clearEntry();
    else if (action === "=") calculate();
    else if (action === ".") appendDecimal();
  });
});

document.querySelectorAll("button.memory").forEach(btn => {
  btn.addEventListener("click", () => {
    const act = btn.dataset.action;
    if (act === "M+") memoryAdd();
    else if (act === "M-") memorySubtract();
    else if (act === "MR") memoryRecall();
    else if (act === "MC") memoryClear();
  });
});

window.addEventListener("keydown", (e) => {
  const key = e.key;

  if (key >= "0" && key <= "9") {
    appendDigit(key);
  } else if (key === ".") {
    appendDecimal();
  } else if (key === "+" || key === "-" || key === "*" || key === "/") {
    const op = key === "*" ? "×" : (key === "/" ? "÷" : key);
    setOperator(op);
  } else if (key === "Enter" || key === "=") {
    e.preventDefault();
    calculate();
  } else if (key === "Escape") {
    clearAll();
  } else if (key === "Backspace") {
    clearEntry();
  }
});

updateDisplay();
renderHistory();