const calculatorForm = document.querySelector("#calculatorForm");
const calculatorDisplay = document.querySelector("#calculatorDisplay");
const calculatorMessage = document.querySelector("#calculatorMessage");
const angleModeToggle = document.querySelector("#angleModeToggle");
let angleMode = "DEG";

function calculate(expression) {
  const compact = expression.toLowerCase().replace(/\s+/g, "");
  const tokens = compact.match(/(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|[a-z]+|[()+\-*/%^!]/g) || [];
  if (!compact || tokens.join("") !== compact || tokens.length > 64) {
    throw new Error("Enter a valid calculation.");
  }

  const toRadians = (angle) => angleMode === "DEG" ? angle * Math.PI / 180 : angle;
  const fromRadians = (angle) => angleMode === "DEG" ? angle * 180 / Math.PI : angle;
  const functions = {
    sin: (value) => Math.sin(toRadians(value)),
    cos: (value) => Math.cos(toRadians(value)),
    tan: (value) => {
      const radians = toRadians(value);
      if (Math.abs(Math.cos(radians)) < 1e-12) {
        throw new Error("Tangent is undefined at this angle.");
      }
      return Math.tan(radians);
    },
    asin: (value) => fromRadians(Math.asin(value)),
    acos: (value) => fromRadians(Math.acos(value)),
    atan: (value) => fromRadians(Math.atan(value)),
    sqrt: (value) => Math.sqrt(value),
    log: (value) => Math.log10(value),
    ln: (value) => Math.log(value),
    abs: (value) => Math.abs(value),
    exp: (value) => Math.exp(value)
  };
  let position = 0;

  function parsePrimary() {
    if (tokens[position] === "(") {
      position += 1;
      const value = parseExpression();
      if (tokens[position] !== ")") throw new Error("Check your parentheses.");
      position += 1;
      return value;
    }

    const token = tokens[position];
    if (!token) throw new Error("Enter a valid calculation.");
    if (/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/.test(token)) {
      position += 1;
      return Number(token);
    }
    if (token === "pi" || token === "e") {
      position += 1;
      return token === "pi" ? Math.PI : Math.E;
    }
    if (Object.prototype.hasOwnProperty.call(functions, token)) {
      position += 1;
      if (tokens[position] !== "(") throw new Error(`Use ${token}(value).`);
      position += 1;
      const value = parseExpression();
      if (tokens[position] !== ")") throw new Error("Check your parentheses.");
      position += 1;
      return functions[token](value);
    }
    throw new Error("Enter a valid calculation.");
  }

  function parsePostfix() {
    let value = parsePrimary();
    while (tokens[position] === "!") {
      position += 1;
      if (!Number.isInteger(value) || value < 0 || value > 170) {
        throw new Error("Factorial needs a whole number from 0 to 170.");
      }
      let result = 1;
      for (let factor = 2; factor <= value; factor += 1) result *= factor;
      value = result;
    }
    return value;
  }

  function parsePower() {
    const value = parsePostfix();
    if (tokens[position] === "^") {
      position += 1;
      return value ** parseUnary();
    }
    return value;
  }

  function parseUnary() {
    if (tokens[position] === "+") {
      position += 1;
      return parseUnary();
    }
    if (tokens[position] === "-") {
      position += 1;
      return -parseUnary();
    }
    return parsePower();
  }

  function parseTerm() {
    let value = parseUnary();
    while (["*", "/", "%"].includes(tokens[position])) {
      const operator = tokens[position];
      position += 1;
      const next = parseUnary();
      if ((operator === "/" || operator === "%") && next === 0) {
        throw new Error("Cannot divide by zero.");
      }
      if (operator === "*") value *= next;
      if (operator === "/") value /= next;
      if (operator === "%") value %= next;
    }
    return value;
  }

  function parseExpression() {
    let value = parseTerm();
    while (tokens[position] === "+" || tokens[position] === "-") {
      const operator = tokens[position];
      position += 1;
      const next = parseTerm();
      value = operator === "+" ? value + next : value - next;
    }
    return value;
  }

  const result = parseExpression();
  if (position !== tokens.length || !Number.isFinite(result)) {
    throw new Error("Enter a valid calculation.");
  }
  return Number(result.toPrecision(12)).toString();
}

calculatorForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    calculatorDisplay.value = calculate(calculatorDisplay.value);
    calculatorMessage.textContent = `Done (${angleMode} mode).`;
  } catch (error) {
    calculatorMessage.textContent = error.message;
  }
});

angleModeToggle.addEventListener("click", () => {
  angleMode = angleMode === "DEG" ? "RAD" : "DEG";
  angleModeToggle.textContent = angleMode;
  angleModeToggle.setAttribute("aria-label", `Angle mode: ${angleMode === "DEG" ? "degrees" : "radians"}`);
  angleModeToggle.setAttribute("aria-pressed", String(angleMode === "DEG"));
  calculatorMessage.textContent = `Angle mode set to ${angleMode === "DEG" ? "degrees" : "radians"}.`;
});

document.querySelector(".calculator-keypad").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.action === "clear") {
    calculatorDisplay.value = "";
    calculatorMessage.textContent = "Cleared.";
  } else if (button.dataset.action === "delete") {
    calculatorDisplay.value = calculatorDisplay.value.slice(0, -1);
    calculatorDisplay.focus();
  } else if (button.dataset.value) {
    calculatorDisplay.value += button.dataset.value;
    calculatorDisplay.focus();
  }
});

const conversions = {
  "km-mi": { convert: (value) => value * 0.621371, from: "km", to: "mi" },
  "mi-km": { convert: (value) => value * 1.609344, from: "mi", to: "km" },
  "kg-lb": { convert: (value) => value * 2.204623, from: "kg", to: "lb" },
  "lb-kg": { convert: (value) => value / 2.204623, from: "lb", to: "kg" },
  "c-f": { convert: (value) => value * 9 / 5 + 32, from: "°C", to: "°F" },
  "f-c": { convert: (value) => (value - 32) * 5 / 9, from: "°F", to: "°C" }
};

document.querySelector("#convertButton").addEventListener("click", () => {
  const value = Number(document.querySelector("#converterValue").value);
  const conversion = conversions[document.querySelector("#converterType").value];
  const result = document.querySelector("#converterResult");
  if (!Number.isFinite(value)) {
    result.textContent = "Enter a valid number to convert.";
    return;
  }
  const converted = Number(conversion.convert(value).toFixed(6));
  result.textContent = `${value} ${conversion.from} = ${converted} ${conversion.to}`;
});

document.querySelector("#randomButton").addEventListener("click", () => {
  const minimum = Number(document.querySelector("#randomMin").value);
  const maximum = Number(document.querySelector("#randomMax").value);
  const result = document.querySelector("#randomResult");
  const message = document.querySelector("#randomMessage");
  if (!Number.isSafeInteger(minimum) || !Number.isSafeInteger(maximum) || minimum > maximum) {
    message.textContent = "Enter whole-number limits with minimum no greater than maximum.";
    result.textContent = "No number picked.";
    return;
  }
  result.textContent = String(minimum + Math.floor(Math.random() * (maximum - minimum + 1)));
  message.textContent = "";
});

const stopwatchDisplay = document.querySelector("#stopwatchDisplay");
const stopwatchStart = document.querySelector("#stopwatchStart");
let stopwatchElapsed = 0;
let stopwatchStartedAt = 0;
let stopwatchTimer = null;

function formatStopwatch(milliseconds) {
  const totalCentiseconds = Math.floor(milliseconds / 10);
  const centiseconds = totalCentiseconds % 100;
  const totalSeconds = Math.floor(totalCentiseconds / 100);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(centiseconds).padStart(2, "0")}`;
}

function updateStopwatch() {
  stopwatchDisplay.textContent = formatStopwatch(stopwatchElapsed + (performance.now() - stopwatchStartedAt));
}

stopwatchStart.addEventListener("click", () => {
  if (stopwatchTimer) {
    stopwatchElapsed += performance.now() - stopwatchStartedAt;
    clearInterval(stopwatchTimer);
    stopwatchTimer = null;
    stopwatchStart.textContent = "Start";
  } else {
    stopwatchStartedAt = performance.now();
    stopwatchTimer = setInterval(updateStopwatch, 10);
    stopwatchStart.textContent = "Stop";
  }
});

document.querySelector("#stopwatchReset").addEventListener("click", () => {
  clearInterval(stopwatchTimer);
  stopwatchTimer = null;
  stopwatchElapsed = 0;
  stopwatchStartedAt = 0;
  stopwatchStart.textContent = "Start";
  stopwatchDisplay.textContent = "00:00.00";
});

const timerDisplay = document.querySelector("#timerDisplay");
const timerMinutes = document.querySelector("#timerMinutes");
const timerSeconds = document.querySelector("#timerSeconds");
const timerStart = document.querySelector("#timerStart");
let timerRemaining = 300;
let timerEndsAt = 0;
let timerInterval = null;

function formatTimer(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function readTimerLength() {
  const minutes = Number(timerMinutes.value);
  const seconds = Number(timerSeconds.value);
  if (!Number.isSafeInteger(minutes) || !Number.isSafeInteger(seconds) ||
      minutes < 0 || minutes > 999 || seconds < 0 || seconds > 59) {
    timerDisplay.textContent = "Invalid time";
    return null;
  }
  return minutes * 60 + seconds;
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  timerStart.textContent = "Start";
}

timerStart.addEventListener("click", () => {
  if (timerInterval) {
    stopTimer();
    return;
  }
  if (timerRemaining <= 0) timerRemaining = readTimerLength();
  if (!timerRemaining) {
    timerDisplay.textContent = "Enter a duration";
    return;
  }
  timerEndsAt = Date.now() + timerRemaining * 1000;
  timerStart.textContent = "Pause";
  timerInterval = setInterval(() => {
    timerRemaining = Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000));
    timerDisplay.textContent = formatTimer(timerRemaining);
    if (timerRemaining === 0) {
      stopTimer();
      timerDisplay.textContent = "Time is up!";
    }
  }, 250);
});

timerMinutes.addEventListener("input", () => {
  stopTimer();
  timerRemaining = readTimerLength() ?? 0;
  if (timerRemaining > 0) timerDisplay.textContent = formatTimer(timerRemaining);
});
timerSeconds.addEventListener("input", () => {
  stopTimer();
  timerRemaining = readTimerLength() ?? 0;
  if (timerRemaining > 0) timerDisplay.textContent = formatTimer(timerRemaining);
});
document.querySelector("#timerReset").addEventListener("click", () => {
  stopTimer();
  timerRemaining = readTimerLength() ?? 0;
  timerDisplay.textContent = timerRemaining ? formatTimer(timerRemaining) : "Invalid time";
});

const passwordLength = document.querySelector("#passwordLength");
const passwordLengthValue = document.querySelector("#passwordLengthValue");
const passwordOutput = document.querySelector("#passwordOutput");
const passwordMessage = document.querySelector("#passwordMessage");

passwordLength.addEventListener("input", () => {
  passwordLengthValue.textContent = passwordLength.value;
});

document.querySelector("#passwordGenerate").addEventListener("click", () => {
  let characters = "abcdefghijklmnopqrstuvwxyz";
  if (document.querySelector("#passwordUpper").checked) characters += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (document.querySelector("#passwordNumbers").checked) characters += "0123456789";
  if (document.querySelector("#passwordSymbols").checked) characters += "!@#$%^&*()-_=+?";

  const length = Number(passwordLength.value);
  const values = new Uint32Array(length);
  crypto.getRandomValues(values);
  passwordOutput.value = Array.from(values, (value) => characters[value % characters.length]).join("");
  passwordMessage.textContent = "A new password is ready.";
});

document.querySelector("#passwordCopy").addEventListener("click", async () => {
  if (!passwordOutput.value) {
    passwordMessage.textContent = "Generate a password first.";
    return;
  }
  try {
    await navigator.clipboard.writeText(passwordOutput.value);
    passwordMessage.textContent = "Copied.";
  } catch {
    passwordOutput.select();
    passwordMessage.textContent = "Password selected; press Ctrl+C to copy.";
  }
});

const textInput = document.querySelector("#textInput");
textInput.addEventListener("input", () => {
  const text = textInput.value;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lines = text.length ? text.split(/\r\n|\r|\n/).length : 0;
  document.querySelector("#wordCount").textContent = String(words);
  document.querySelector("#characterCount").textContent = String(text.length);
  document.querySelector("#lineCount").textContent = String(lines);
});

const notepadInput = document.querySelector("#notepadInput");
const notepadMessage = document.querySelector("#notepadMessage");
const notepadStorageKey = "s_l_web_tools_notes";

try {
  notepadInput.value = localStorage.getItem(notepadStorageKey) || "";
  notepadMessage.textContent = notepadInput.value ? "Notes restored from this browser." : "Notes save automatically in this browser.";
} catch {
  notepadMessage.textContent = "Browser storage is unavailable; notes will not persist after leaving this page.";
}

notepadInput.addEventListener("input", () => {
  try {
    localStorage.setItem(notepadStorageKey, notepadInput.value);
    notepadMessage.textContent = "Saved on this device.";
  } catch {
    notepadMessage.textContent = "Could not save notes in this browser.";
  }
});

document.querySelector("#notepadClear").addEventListener("click", () => {
  notepadInput.value = "";
  try {
    localStorage.removeItem(notepadStorageKey);
    notepadMessage.textContent = "Notes cleared.";
  } catch {
    notepadMessage.textContent = "Notes cleared here, but browser storage could not be updated.";
  }
});

const jsonInput = document.querySelector("#jsonInput");
const jsonOutput = document.querySelector("#jsonOutput");
const jsonMessage = document.querySelector("#jsonMessage");

function transformJson(indent) {
  try {
    const parsed = JSON.parse(jsonInput.value);
    jsonOutput.value = JSON.stringify(parsed, null, indent);
    jsonMessage.textContent = "Valid JSON.";
  } catch (error) {
    jsonMessage.textContent = `Invalid JSON: ${error.message}`;
  }
}

document.querySelector("#jsonFormat").addEventListener("click", () => transformJson(2));
document.querySelector("#jsonMinify").addEventListener("click", () => transformJson(0));

const base64Input = document.querySelector("#base64Input");
const base64Output = document.querySelector("#base64Output");
const base64Message = document.querySelector("#base64Message");

document.querySelector("#base64Encode").addEventListener("click", () => {
  const bytes = new TextEncoder().encode(base64Input.value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  base64Output.value = btoa(binary);
  base64Message.textContent = "Text encoded as UTF-8 Base64.";
});

document.querySelector("#base64Decode").addEventListener("click", () => {
  try {
    const binary = atob(base64Input.value.replace(/\s+/g, ""));
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    base64Output.value = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    base64Message.textContent = "Base64 decoded as UTF-8 text.";
  } catch {
    base64Message.textContent = "Enter valid Base64 containing UTF-8 text.";
  }
});

const colorInput = document.querySelector("#colorInput");
const colorHex = document.querySelector("#colorHex");
const colorRgb = document.querySelector("#colorRgb");
const colorMessage = document.querySelector("#colorMessage");

function updateColor(hex) {
  if (!/^#[\da-f]{6}$/i.test(hex)) {
    colorMessage.textContent = "Enter a 6-digit HEX color, such as #6750a4.";
    return;
  }
  const normalized = hex.toLowerCase();
  const channels = normalized.slice(1).match(/.{2}/g).map((channel) => Number.parseInt(channel, 16));
  colorHex.value = normalized;
  colorInput.value = normalized;
  colorRgb.textContent = `RGB(${channels.join(", ")})`;
  colorRgb.style.backgroundColor = normalized;
  const brightness = (channels[0] * 299 + channels[1] * 587 + channels[2] * 114) / 1000;
  colorRgb.style.color = brightness > 150 ? "#1d1b20" : "#ffffff";
  colorMessage.textContent = "HEX and RGB values updated.";
}

colorInput.addEventListener("input", () => updateColor(colorInput.value));
colorHex.addEventListener("input", () => updateColor(colorHex.value));

const percentageValue = document.querySelector("#percentageValue");
const percentageAmount = document.querySelector("#percentageAmount");
const percentageResult = document.querySelector("#percentageResult");
const percentageMessage = document.querySelector("#percentageMessage");

document.querySelector("#percentageCalculate").addEventListener("click", () => {
  const percentage = percentageValue.valueAsNumber;
  const amount = percentageAmount.valueAsNumber;
  if (!Number.isFinite(percentage) || !Number.isFinite(amount)) {
    percentageMessage.textContent = "Enter a valid percentage and amount.";
    return;
  }
  const result = percentage / 100 * amount;
  if (!Number.isFinite(result)) {
    percentageMessage.textContent = "That result is outside the supported number range.";
    return;
  }
  percentageResult.textContent = `${percentage}% of ${amount} = ${Number(result.toPrecision(12))}`;
  percentageMessage.textContent = "";
});

document.querySelector("#dateDifferenceCalculate").addEventListener("click", () => {
  const start = document.querySelector("#dateStart").value;
  const end = document.querySelector("#dateEnd").value;
  const result = document.querySelector("#dateDifferenceResult");
  if (!start || !end) {
    result.textContent = "Choose both a start and end date.";
    return;
  }
  const startTime = Date.parse(`${start}T00:00:00Z`);
  const endTime = Date.parse(`${end}T00:00:00Z`);
  if (!Number.isFinite(startTime) || !Number.isFinite(endTime)) {
    result.textContent = "Enter two valid dates.";
    return;
  }
  const days = Math.round(Math.abs(endTime - startTime) / 86400000);
  result.textContent = `${days} ${days === 1 ? "day" : "days"} between the dates.`;
});

const urlInput = document.querySelector("#urlInput");
const urlOutput = document.querySelector("#urlOutput");
const urlMessage = document.querySelector("#urlMessage");

document.querySelector("#urlEncode").addEventListener("click", () => {
  urlOutput.value = encodeURIComponent(urlInput.value);
  urlMessage.textContent = "Text encoded as a URL component.";
});

document.querySelector("#urlDecode").addEventListener("click", () => {
  try {
    urlOutput.value = decodeURIComponent(urlInput.value);
    urlMessage.textContent = "URL component decoded.";
  } catch {
    urlMessage.textContent = "Enter a valid encoded URL component.";
  }
});
