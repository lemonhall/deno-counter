import { handleRequest } from "./server.ts";

const server = Deno.serve(handleRequest);
await server.finished;
