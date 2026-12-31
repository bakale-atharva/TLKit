import { createMcpHandler } from "mcp-handler";
import { registerAllTools, SERVER_INFO } from "@/mcp/register";

/** Hard ceiling for a single hosted MCP request body (covers 50,000 chars + 6 KB profile + envelope). */
const MAX_BODY_BYTES = 128 * 1024;

const mcpHandler = createMcpHandler(
  (server) => {
    registerAllTools(server);
  },
  {
    serverInfo: SERVER_INFO,
    verboseLogs: false,
    telemetry: false,
    maxSubscriptions: 0,
  },
);

async function handlePost(request: Request): Promise<Response> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
    return Response.json(
      {
        jsonrpc: "2.0",
        error: { code: -32602, message: "Request body exceeds the 128 KB limit." },
        id: null,
      },
      { status: 413 },
    );
  }

  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
    return Response.json(
      {
        jsonrpc: "2.0",
        error: { code: -32602, message: "Request body exceeds the 128 KB limit." },
        id: null,
      },
      { status: 413 },
    );
  }

  const forwarded = new Request(request.url, {
    method: request.method,
    headers: request.headers,
    body: raw,
  });
  return mcpHandler(forwarded);
}

export const GET = mcpHandler;
export const POST = handlePost;
