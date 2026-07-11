const routes = new Map<string, { path: string; contentType: string }>([
  ["/", { path: "./ui/index.html", contentType: "text/html; charset=utf-8" }],
  [
    "/styles.css",
    { path: "./ui/styles.css", contentType: "text/css; charset=utf-8" },
  ],
  [
    "/app.ts",
    { path: "./ui/app.ts", contentType: "text/javascript; charset=utf-8" },
  ],
  [
    "/counter.ts",
    { path: "./ui/counter.ts", contentType: "text/javascript; charset=utf-8" },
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

if (import.meta.main) {
  Deno.serve(handleRequest);
}
