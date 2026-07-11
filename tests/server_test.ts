import { assertEquals, assertStringIncludes } from "@std/assert";
import { handleRequest } from "../server.ts";

Deno.test("root serves the counter document", async () => {
  const response = await handleRequest(new Request("http://desktop/"));

  assertEquals(response.status, 200);
  assertStringIncludes(
    response.headers.get("content-type") ?? "",
    "text/html",
  );
});

Deno.test("known assets use the expected content type", async () => {
  const response = await handleRequest(
    new Request("http://desktop/counter.js"),
  );

  assertEquals(response.status, 200);
  assertStringIncludes(
    response.headers.get("content-type") ?? "",
    "text/javascript",
  );
});

Deno.test("unknown assets return a clear 404", async () => {
  const response = await handleRequest(
    new Request("http://desktop/missing"),
  );

  assertEquals(response.status, 404);
  assertEquals(await response.text(), "Not Found");
});

Deno.test("document exposes accessible counter controls", async () => {
  const response = await handleRequest(new Request("http://desktop/"));
  const html = await response.text();

  assertStringIncludes(html, 'id="count"');
  assertStringIncludes(html, 'aria-live="polite"');
  assertStringIncludes(html, 'id="increment"');
  assertStringIncludes(html, 'id="reset"');
});

Deno.test("styles respect reduced motion preferences", async () => {
  const response = await handleRequest(
    new Request("http://desktop/styles.css"),
  );
  const css = await response.text();

  assertStringIncludes(css, "prefers-reduced-motion: reduce");
});
