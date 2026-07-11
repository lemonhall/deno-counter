import { assertStringIncludes } from "@std/assert";

Deno.test("document exposes accessible counter controls", async () => {
  const html = await Deno.readTextFile(
    new URL("../ui/index.html", import.meta.url),
  );

  assertStringIncludes(html, 'id="count"');
  assertStringIncludes(html, 'aria-live="polite"');
  assertStringIncludes(html, 'id="increment"');
  assertStringIncludes(html, 'id="reset"');
});

Deno.test("styles respect reduced motion preferences", async () => {
  const css = await Deno.readTextFile(
    new URL("../ui/styles.css", import.meta.url),
  );

  assertStringIncludes(css, "prefers-reduced-motion: reduce");
});
