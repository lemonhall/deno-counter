import { assertEquals } from "@std/assert";

Deno.test("desktop config uses WebView2 and the fixed app identity", async () => {
  const text = await Deno.readTextFile(
    new URL("../deno.json", import.meta.url),
  );
  const config = JSON.parse(text);

  assertEquals(config.desktop.backend, "webview");
  assertEquals(config.desktop.app.identifier, "me.lemonhall.counter");
  assertEquals(config.desktop.app.icons.windows, "./assets/counter.ico");
});
