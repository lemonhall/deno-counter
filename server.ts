const routes = new Map<string, { path: string; contentType: string }>([
  ["/", { path: "./ui/index.html", contentType: "text/html; charset=utf-8" }],
  [
    "/styles.css",
    { path: "./ui/styles.css", contentType: "text/css; charset=utf-8" },
  ],
  [
    "/app.js",
    { path: "./ui/app.js", contentType: "text/javascript; charset=utf-8" },
  ],
  [
    "/counter.js",
    { path: "./ui/counter.js", contentType: "text/javascript; charset=utf-8" },
  ],
]);

export async function handleRequest(request: Request): Promise<Response> {
  const route = routes.get(new URL(request.url).pathname);

  if (!route) {
    return new Response("Not Found", { status: 404 });
  }

  const body = await Deno.readFile(new URL(route.path, import.meta.url));
  return new Response(body, {
    headers: { "content-type": route.contentType },
  });
}
