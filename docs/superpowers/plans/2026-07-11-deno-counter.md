# Deno Counter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a fixed-size Windows 11 hand counter as a standalone Deno Desktop executable using the system WebView2 runtime.

**Architecture:** A Deno entrypoint owns the native window and serves explicit UI assets. A framework-free TypeScript module owns the in-memory counter state; semantic HTML and CSS provide the accessible interface and motion without persistence or npm dependencies.

**Tech Stack:** Deno 2.9.2, Deno Desktop, WebView2, TypeScript, HTML, CSS, Deno test

---

## Architecture Change: Tauri 2 + WebView2

The Deno Desktop shell is retired after Deno 2.9.1/2.9.2, multiple Laufey versions, the official minimal HTML example, embedded assets, and a repaired WebView2 Runtime all reproduced the same blocking white-window failure. The user approved replacing only the desktop shell with Tauri 2 while retaining the existing framework-free UI, in-memory counter behavior, animation, accessibility, and custom icon.

The replacement uses Tauri's system WebView2 runtime, packages `ui/` directly through `frontendDist`, and fixes the native window at 420 x 590 with resizing disabled. New work follows TDD: configuration and static-asset tests must fail before the Tauri project and relative asset paths are added. Final verification requires the JavaScript tests, Rust checks/tests, a release build, and an actual launch that remains running and renders non-white content.

### Migration Task 1: Record and test the new desktop contract

**Files:**
- Modify: `docs/superpowers/specs/2026-07-11-deno-counter-design.md`
- Modify: `docs/superpowers/plans/2026-07-11-deno-counter.md`
- Modify: `tests/config_test.ts`

- [ ] Add this architecture-change record and commit it independently.
- [ ] Replace the Deno Desktop configuration assertions with Tauri 2 assertions for identifier, title, 420 x 590 dimensions, disabled resizing, `frontendDist`, and custom Windows icons.
- [ ] Add an HTML assertion requiring relative stylesheet and module-script URLs.
- [ ] Run the focused tests and confirm they fail because the Tauri files do not exist and the current URLs are absolute.

### Migration Task 2: Add the minimal Tauri shell

**Files:**
- Create: `package.json`
- Create: `src-tauri/Cargo.toml`
- Create: `src-tauri/build.rs`
- Create: `src-tauri/src/main.rs`
- Create: `src-tauri/src/lib.rs`
- Create: `src-tauri/tauri.conf.json`
- Create: `src-tauri/capabilities/default.json`
- Create: `src-tauri/icons/icon.ico`
- Create: `src-tauri/icons/icon.png`
- Modify: `ui/index.html`
- Modify: `.gitignore`

- [ ] Configure Tauri 2.11 with `frontendDist` pointing to `../ui`, no frontend build command, and the required fixed native window.
- [ ] Use the default Windows WebView2 backend and existing icon artwork; do not add CEF, React, Vue, or Vite.
- [ ] Change UI resource URLs to relative paths so packaged assets resolve under the Tauri protocol.
- [ ] Run the focused tests until green, then run all existing counter tests.

### Migration Task 3: Retire Deno Desktop and verify the executable

**Files:**
- Modify: `deno.json`
- Modify: `README.md`
- Retire: `main.ts`
- Retire: `server.ts`
- Retire: `tests/server_test.ts`

- [ ] Keep Deno only as the lightweight JavaScript test runner and formatter; remove Desktop build/dev tasks and obsolete server tests.
- [ ] Run `deno task check`, `deno task test`, `cargo test`, `cargo check`, and `npm run tauri build`.
- [ ] Launch the release executable and verify it stays running, renders the counter, uses a standard title bar and custom icon, and cannot be resized.
- [ ] Exercise mouse and keyboard counting/reset behavior and capture a screenshot for visual QA.
- [ ] Document the verified executable and installer paths in `README.md`.

---

## File Map

- `deno.json`: tasks and Desktop metadata.
- `main.ts`: asset router, HTTP handler, and native window setup.
- `ui/counter.ts`: pure counter state and digit-size helper.
- `ui/app.ts`: DOM bindings, keyboard handling, and animation triggers.
- `ui/index.html`: semantic interface.
- `ui/styles.css`: fixed layout, visual design, and motion.
- `tests/counter_test.ts`: state tests.
- `tests/server_test.ts`: HTTP route tests.
- `assets/counter-source.png`: generated icon artwork.
- `assets/counter.ico`: multi-resolution Windows icon.
- `README.md`: verified development and build instructions.

### Task 1: Install and pin Deno 2.9.2

**Files:**
- Create later: `deno.json`

- [ ] **Step 1: Confirm Deno is unavailable**

Run `Get-Command deno -ErrorAction SilentlyContinue` and inspect `$HOME\.deno\bin`.

Expected: no usable `deno` command.

- [ ] **Step 2: Install official Deno through PowerShell 7**

```powershell
$env:HTTP_PROXY='http://127.0.0.1:7897'; $env:HTTPS_PROXY='http://127.0.0.1:7897'; irm https://deno.land/install.ps1 | iex
```

Expected: Deno is installed under `$HOME\.deno\bin`.

- [ ] **Step 3: Verify and pin the version**

```powershell
$env:PATH="$HOME\.deno\bin;$env:PATH"; deno --version; deno help desktop
```

Expected: `deno 2.9.2` and Desktop help. If a newer version was installed, run `deno upgrade 2.9.2` and verify again.

### Task 2: Implement counter state with TDD

**Files:**
- Create: `tests/counter_test.ts`
- Create: `ui/counter.ts`

- [ ] **Step 1: Write failing tests**

```ts
import { assertEquals, assertFalse } from "jsr:@std/assert@1";
import { Counter, getDigitSize } from "../ui/counter.ts";

Deno.test("counter increments exactly", () => {
  const counter = new Counter();
  assertEquals(counter.value, 0);
  assertEquals(counter.increment(), 1);
  assertEquals(counter.increment(), 2);
});

Deno.test("reset is idempotent", () => {
  const counter = new Counter();
  counter.increment();
  assertEquals(counter.reset(), 0);
  assertEquals(counter.reset(), 0);
});

Deno.test("counter stops at MAX_SAFE_INTEGER", () => {
  const counter = new Counter(Number.MAX_SAFE_INTEGER);
  assertEquals(counter.increment(), Number.MAX_SAFE_INTEGER);
  assertFalse(counter.canIncrement);
});

Deno.test("digit sizing handles long values", () => {
  assertEquals(getDigitSize(9), "short");
  assertEquals(getDigitSize(9999), "medium");
  assertEquals(getDigitSize(99999999), "long");
});
```

- [ ] **Step 2: Run `deno test tests/counter_test.ts`**

Expected: FAIL because `ui/counter.ts` is missing.

- [ ] **Step 3: Add the minimal implementation**

```ts
export type DigitSize = "short" | "medium" | "long";

export class Counter {
  #value: number;
  constructor(initialValue = 0) {
    this.#value = Math.max(0, Math.min(initialValue, Number.MAX_SAFE_INTEGER));
  }
  get value(): number { return this.#value; }
  get canIncrement(): boolean { return this.#value < Number.MAX_SAFE_INTEGER; }
  increment(): number {
    if (this.canIncrement) this.#value += 1;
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
```

- [ ] **Step 4: Re-run the test and commit**

Expected: four tests PASS. Commit `ui/counter.ts` and `tests/counter_test.ts` as `feat: add counter state`.

### Task 3: Implement the asset server with TDD

**Files:**
- Create: `tests/server_test.ts`
- Create: `main.ts`
- Create placeholders: `ui/index.html`, `ui/styles.css`, `ui/app.ts`

- [ ] **Step 1: Write failing route tests**

```ts
import { assertEquals, assertStringIncludes } from "jsr:@std/assert@1";
import { handleRequest } from "../main.ts";

Deno.test("root serves HTML", async () => {
  const response = await handleRequest(new Request("http://desktop/"));
  assertEquals(response.status, 200);
  assertStringIncludes(response.headers.get("content-type") ?? "", "text/html");
});

Deno.test("unknown paths return 404", async () => {
  const response = await handleRequest(new Request("http://desktop/missing"));
  assertEquals(response.status, 404);
  assertEquals(await response.text(), "Not Found");
});
```

- [ ] **Step 2: Run `deno test tests/server_test.ts`**

Expected: FAIL because `main.ts` is missing.

- [ ] **Step 3: Implement explicit routes**

Export `handleRequest(request)` from `main.ts`. Map only `/`, `/styles.css`, `/app.ts`, and `/counter.ts` to files under `ui/`, set correct content types, return `404 Not Found` otherwise, and start `Deno.serve(handleRequest)` only when `import.meta.main` is true.

- [ ] **Step 4: Re-run tests and commit**

Expected: both tests PASS. Commit server, tests, and UI placeholders as `feat: serve desktop assets`.

### Task 4: Build the interface and fixed Desktop window

**Files:**
- Create: `deno.json`
- Modify: `main.ts`, `ui/index.html`, `ui/app.ts`, `ui/styles.css`

- [ ] **Step 1: Add semantic HTML**

Use one full-height `main`, a quiet “手工计数器” label, an `output aria-live="polite"`, a native `+1` button, and a native “清零” button.

- [ ] **Step 2: Bind inputs to shared state**

Render the count and `data-size`; restart CSS animation classes without delaying state changes; map click, `Space`, and `Enter` to increment; map `Escape` to reset; ignore `KeyboardEvent.repeat`.

- [ ] **Step 3: Implement stable styling**

Use a cool near-white background, dark neutral text, green primary action, fixed grid tracks, a 164px circular button, visible focus states, 180ms number motion, press/ripple feedback, and `prefers-reduced-motion` overrides.

- [ ] **Step 4: Configure the native window**

```ts
new Deno.BrowserWindow({
  title: "手工计数器",
  width: 420,
  height: 590,
  resizable: false,
});
```

Configure `deno.json` with application identifier `me.lemonhall.counter`, `desktop.backend: "webview"`, Windows icon `./assets/counter.ico`, `dist/` output, and `dev`, `check`, `test`, and `build` tasks.

- [ ] **Step 5: Verify and commit**

Run `deno fmt --check`, `deno lint`, `deno check --desktop main.ts ui/app.ts ui/counter.ts`, and `deno test`.

Expected: all commands exit 0. Commit as `feat: add counter desktop interface`.

### Task 5: Generate the custom Windows icon

**Files:**
- Create: `assets/counter-source.png`
- Create: `assets/counter.ico`

- [ ] **Step 1: Use the imagegen skill**

Generate square transparent artwork: a clean green circular counter button with a centered white plus mark, legible at 16px and consistent with the UI.

- [ ] **Step 2: Build a multi-resolution ICO**

Include 16, 24, 32, 48, 64, 128, and 256px frames using an available image conversion tool.

- [ ] **Step 3: Verify and commit**

Inspect the PNG visually, verify transparency, inspect ICO sizes, then commit as `feat: add counter app icon`.

### Task 6: Build and verify the executable

**Files:**
- Create: `.gitignore`
- Create: `README.md`
- Generate: `dist/`

- [ ] **Step 1: Document verified commands**

Document Deno 2.9.2, `deno task dev`, `deno task check`, `deno task test`, `deno task build`, the WebView2 dependency, and the artifact path. Ignore `dist/`.

- [ ] **Step 2: Run full automated verification**

Run `deno task check`, `deno task test`, and `deno task build`.

Expected: all checks pass and the Windows executable appears under `dist/`.

- [ ] **Step 3: Launch and inspect the app**

Confirm standard title bar, custom icon, centered fixed 420 x 590 window, WebView2 rendering, and disabled resizing.

- [ ] **Step 4: Exercise interactions and visual states**

Verify mouse clicks, rapid clicks, `Space`, `Enter`, `Escape`, reset at zero, long-number sizing, focus visibility, reduced-motion behavior, and absence of overlap. Capture a screenshot for visual QA.

- [ ] **Step 5: Final commit**

Commit `.gitignore` and `README.md` as `docs: add counter build instructions`. Confirm `git status --short` contains no unintended changes.
