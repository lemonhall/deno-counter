import {
  assertEquals,
  assertStringIncludes,
} from "jsr:@std/assert@1";
import { handleRequest } from "../main.ts";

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
    new Request("http://desktop/counter.ts"),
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
