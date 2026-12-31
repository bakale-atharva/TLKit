import { McpServer } from "@modelcontextprotocol/server";
import { registerHumanizerTools } from "../modules/humanizer/mcp.ts";

export const SERVER_INFO = {
  name: "tlkit",
  version: "0.1.0",
} as const;

export function registerAllTools(server: McpServer): void {
  registerHumanizerTools(server);
}

export function createTlkitServer(): McpServer {
  const server = new McpServer(SERVER_INFO, {
    capabilities: { tools: {} },
  });
  registerAllTools(server);
  return server;
}
