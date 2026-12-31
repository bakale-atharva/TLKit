import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createTlkitServer } from "./register.ts";

serveStdio(createTlkitServer, {
  onerror: (error) => {
    console.error("[tlkit-mcp]", error.message);
  },
});
