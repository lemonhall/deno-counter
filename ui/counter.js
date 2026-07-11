export class Counter {
  #value;

  constructor(initialValue = 0) {
    this.#value = Math.max(
      0,
      Math.min(initialValue, Number.MAX_SAFE_INTEGER),
    );
  }

  get value() {
    return this.#value;
  }

  get canIncrement() {
    return this.#value < Number.MAX_SAFE_INTEGER;
  }

  increment() {
    if (this.canIncrement) {
      this.#value += 1;
    }

    return this.#value;
  }

  reset() {
    this.#value = 0;
    return this.#value;
  }
}

export function getDigitSize(value) {
  const digits = String(value).length;

  if (digits <= 3) return "short";
  if (digits <= 6) return "medium";
  return "long";
}

export function getCounterAction(key, repeat) {
  if (repeat) return null;
  if (key === " " || key === "Enter") return "increment";
  if (key === "Escape") return "reset";
  return null;
}
