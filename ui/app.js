import { Counter, getCounterAction, getDigitSize } from "./counter.js";

const counter = new Counter();
const countElement = document.querySelector("#count");
const incrementButton = document.querySelector("#increment");
const resetButton = document.querySelector("#reset");

if (!countElement || !incrementButton || !resetButton) {
  throw new Error("Counter controls are missing from the document");
}

function restartAnimation(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

function render(animation) {
  countElement.textContent = String(counter.value);
  countElement.dataset.size = getDigitSize(counter.value);
  restartAnimation(countElement, animation);
}

function increment() {
  counter.increment();
  render("is-incrementing");
  restartAnimation(incrementButton, "is-pulsing");
}

function reset() {
  counter.reset();
  render("is-resetting");
}

incrementButton.addEventListener("click", increment);
resetButton.addEventListener("click", reset);

globalThis.addEventListener("keydown", (event) => {
  const action = getCounterAction(event.key, event.repeat);
  if (!action) return;

  event.preventDefault();
  if (action === "increment") increment();
  if (action === "reset") reset();
});

render("is-ready");
