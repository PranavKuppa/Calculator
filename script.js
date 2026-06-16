const num1Input = document.getElementById("num1");
const num2Input = document.getElementById("num2");
const resultEl = document.getElementById("result");
const historyList = document.getElementById("history-list");
const themeToggle = document.getElementById("theme-toggle");
const clearHistoryBtn = document.getElementById("clear-history");
const clearAllBtn = document.getElementById("clear-all");
const opButtons = document.querySelectorAll(".op");

const ops = {
    add: { symbol: "+", calc: (a, b) => a + b },
    subtract: { symbol: "-", calc: (a, b) => a - b },
    multiply: { symbol: "x", calc: (a, b) => a * b },
    divide: { symbol: "÷", calc: (a, b) => a / b },
};

const keyOps = { "+": "add", "-": "subtract", "*": "multiply", "/": "divide" };

function readInputs() {
    const a = num1Input.value.trim();
    const b = num2Input.value.trim();

    if (!a || !b) return { error: "Please enter both numbers." };

    const num1 = Number(a);
    const num2 = Number(b);

    if (!Number.isFinite(num1) || !Number.isFinite(num2)) {
        return { error: "Please enter valid numbers." };
    }

    return { num1, num2 };
}

function showResult(text, isError) {
    resultEl.classList.remove("fade", "error");
    void resultEl.offsetWidth;
    resultEl.textContent = text;
    resultEl.classList.add("fade");
    if (isError) resultEl.classList.add("error");
}

function setInvalid(show) {
    num1Input.classList.toggle("invalid", show);
    num2Input.classList.toggle("invalid", show);
}

function calculate(operation) {
    setInvalid(false);
    opButtons.forEach((btn) => btn.classList.toggle("active", btn.dataset.op === operation));

    const input = readInputs();
    if (input.error) {
        setInvalid(true);
        showResult(input.error, true);
        return;
    }

    const { num1, num2 } = input;

    if (operation === "divide" && num2 === 0) {
        showResult("Cannot divide by zero.", true);
        return;
    }

    const { symbol, calc } = ops[operation];
    const raw = calc(num1, num2);
    const value = Number.isInteger(raw) ? raw : parseFloat(raw.toFixed(10));

    showResult(String(value), false);
    addHistory(`${num1} ${symbol} ${num2} = ${value}`);
}

function addHistory(line) {
    const li = document.createElement("li");
    li.textContent = line;
    historyList.prepend(li);
}

function setTheme(dark) {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    themeToggle.textContent = dark ? "Light" : "Dark";
    localStorage.setItem("theme", dark ? "dark" : "light");
}

opButtons.forEach((btn) => {
    btn.addEventListener("click", () => calculate(btn.dataset.op));
});

themeToggle.addEventListener("click", () => {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    setTheme(!dark);
});

clearHistoryBtn.addEventListener("click", () => {
    historyList.innerHTML = "";
});

clearAllBtn.addEventListener("click", () => {
    num1Input.value = "";
    num2Input.value = "";
    setInvalid(false);
    opButtons.forEach((btn) => btn.classList.remove("active"));
    resultEl.classList.remove("fade", "error");
    resultEl.textContent = "—";
});

document.addEventListener("keydown", (e) => {
    if (e.target === num1Input || e.target === num2Input) return;

    const op = keyOps[e.key];
    if (!op) return;

    e.preventDefault();
    calculate(op);
});

[num1Input, num2Input].forEach((input) => {
    input.addEventListener("input", () => input.classList.remove("invalid"));
});

const saved = localStorage.getItem("theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
setTheme(saved === "dark" || (!saved && prefersDark));
