import appScript from "./ui/app.js" with { type: "text" };
import counterScript from "./ui/counter.js" with { type: "text" };
import indexHtml from "./ui/index.html" with { type: "text" };
import styles from "./ui/styles.css" with { type: "text" };

const routes = new Map<string, { body: string; contentType: string }>([
  ["/", { body: indexHtml, contentType: "text/html; charset=utf-8" }],
  [
    "/styles.css",
    { body: styles, contentType: "text/css; charset=utf-8" },
  ],
  [
    "/app.js",
    { body: appScript, contentType: "text/javascript; charset=utf-8" },
  ],
  [
    "/counter.js",
    { body: counterScript, contentType: "text/javascript; charset=utf-8" },
  ],
]);

export function handleRequest(request: Request): Response {
  const pathname = new URL(request.url).pathname;
  const route = routes.get(pathname);

  if (!route) {
    return new Response("Not Found", { status: 404 });
  }

  return new Response(route.body, {
    headers: { "content-type": route.contentType },
  });
}
