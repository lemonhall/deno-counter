import { handleRequest } from "./server.ts";

new Deno.BrowserWindow({
  title: "手工计数器",
  width: 420,
  height: 590,
  resizable: false,
});

Deno.serve(handleRequest);
