import { assertEquals, assertStringIncludes } from "@std/assert";

Deno.test("Tauri config defines the fixed Windows counter window", async () => {
  const text = await Deno.readTextFile(
    new URL("../src-tauri/tauri.conf.json", import.meta.url),
  );
  const config = JSON.parse(text);
  const window = config.app.windows[0];

  assertEquals(config.identifier, "me.lemonhall.counter");
  assertEquals(config.productName, "Hand Counter");
  assertEquals(config.build.frontendDist, "../ui");
  assertEquals(window.title, "手工计数器");
  assertEquals(window.width, 420);
  assertEquals(window.height, 590);
  assertEquals(window.resizable, false);
  assertEquals(window.maximizable, false);
  assertEquals(window.center, true);
  assertEquals(window.zoomHotkeysEnabled, false);
  assertEquals(config.bundle.icon.includes("icons/icon.ico"), true);
});

Deno.test("Tauri package uses the stable v2 toolchain", async () => {
  const packageText = await Deno.readTextFile(
    new URL("../package.json", import.meta.url),
  );
  const cargoText = await Deno.readTextFile(
    new URL("../src-tauri/Cargo.toml", import.meta.url),
  );
  const packageConfig = JSON.parse(packageText);

  assertEquals(packageConfig.scripts.tauri, "tauri");
  assertEquals(packageConfig.devDependencies["@tauri-apps/cli"], "2.11.4");
  assertStringIncludes(cargoText, 'tauri = { version = "2.11.5"');
  assertStringIncludes(cargoText, 'tauri-build = { version = "2.6.3"');
});

Deno.test("packaged document uses relative asset URLs", async () => {
  const html = await Deno.readTextFile(
    new URL("../ui/index.html", import.meta.url),
  );

  assertStringIncludes(html, 'href="./styles.css"');
  assertStringIncludes(html, 'src="./app.js"');
});

Deno.test("Deno tasks validate the frontend without Desktop commands", async () => {
  const text = await Deno.readTextFile(
    new URL("../deno.json", import.meta.url),
  );
  const config = JSON.parse(text);

  assertEquals(Object.keys(config.tasks), ["check", "test"]);
  assertEquals(text.includes("deno desktop"), false);
  assertEquals(text.includes("--desktop"), false);
});

Deno.test("Windows icon contains the required bitmap frames", async () => {
  const png = await Deno.readFile(
    new URL("../assets/counter-source.png", import.meta.url),
  );
  const ico = await Deno.readFile(
    new URL("../assets/counter.ico", import.meta.url),
  );
  const packagedPng = await Deno.readFile(
    new URL("../src-tauri/icons/icon.png", import.meta.url),
  );
  const packagedIco = await Deno.readFile(
    new URL("../src-tauri/icons/icon.ico", import.meta.url),
  );

  assertEquals([...png.slice(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assertEquals([...ico.slice(0, 4)], [0, 0, 1, 0]);
  assertEquals(ico[4] | (ico[5] << 8), 7);
  assertEquals([...packagedPng.slice(0, 8)], [...png.slice(0, 8)]);
  assertEquals([...packagedIco.slice(0, 6)], [...ico.slice(0, 6)]);
});
