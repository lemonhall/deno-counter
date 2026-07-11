import { assertEquals } from "@std/assert";

Deno.test("desktop config uses WebView2 and the fixed app identity", async () => {
  const text = await Deno.readTextFile(
    new URL("../deno.json", import.meta.url),
  );
  const config = JSON.parse(text);

  assertEquals(config.desktop.backend, "webview");
  assertEquals(config.desktop.app.identifier, "me.lemonhall.counter");
  assertEquals(config.desktop.app.icons.windows, "./assets/counter.ico");
  assertEquals(config.desktop.output.windows, "./dist/HandCounter");
  assertEquals(config.tasks.build.includes("--include ui"), true);
});

Deno.test("Windows icon contains the required bitmap frames", async () => {
  const png = await Deno.readFile(
    new URL("../assets/counter-source.png", import.meta.url),
  );
  const ico = await Deno.readFile(
    new URL("../assets/counter.ico", import.meta.url),
  );

  assertEquals([...png.slice(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assertEquals([...ico.slice(0, 4)], [0, 0, 1, 0]);
  assertEquals(ico[4] | (ico[5] << 8), 7);
});
