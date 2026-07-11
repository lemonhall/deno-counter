export type DigitSize = "short" | "medium" | "long";

export class Counter {
  #value: number;

  constructor(initialValue = 0) {
    this.#value = Math.max(
      0,
      Math.min(initialValue, Number.MAX_SAFE_INTEGER),
    );
  }

  get value(): number {
    return this.#value;
  }

  get canIncrement(): boolean {
    return this.#value < Number.MAX_SAFE_INTEGER;
  }

  increment(): number {
    if (this.canIncrement) {
      this.#value += 1;
    }

    return this.#value;
  }

  reset(): number {
    this.#value = 0;
    return this.#value;
  }
}

export function getDigitSize(value: number): DigitSize {
  const digits = String(value).length;

  if (digits <= 3) return "short";
  if (digits <= 6) return "medium";
  return "long";
}
