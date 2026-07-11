import { assertEquals, assertFalse } from "@std/assert";
import { Counter, getCounterAction, getDigitSize } from "../ui/counter.js";

Deno.test("counter starts at zero and increments exactly", () => {
  const counter = new Counter();

  assertEquals(counter.value, 0);
  assertEquals(counter.increment(), 1);
  assertEquals(counter.increment(), 2);
});

Deno.test("reset is immediate and idempotent", () => {
  const counter = new Counter();
  counter.increment();

  assertEquals(counter.reset(), 0);
  assertEquals(counter.reset(), 0);
});

Deno.test("counter stops at the largest safe integer", () => {
  const counter = new Counter(Number.MAX_SAFE_INTEGER);

  assertEquals(counter.increment(), Number.MAX_SAFE_INTEGER);
  assertFalse(counter.canIncrement);
});

Deno.test("digit sizing is stable for long values", () => {
  assertEquals(getDigitSize(9), "short");
  assertEquals(getDigitSize(9999), "medium");
  assertEquals(getDigitSize(99999999), "long");
});

Deno.test("keyboard controls map to counter actions", () => {
  assertEquals(getCounterAction(" ", false), "increment");
  assertEquals(getCounterAction("Enter", false), "increment");
  assertEquals(getCounterAction("Escape", false), "reset");
  assertEquals(getCounterAction("x", false), null);
});

Deno.test("repeated keydown events are ignored", () => {
  assertEquals(getCounterAction(" ", true), null);
  assertEquals(getCounterAction("Escape", true), null);
});
