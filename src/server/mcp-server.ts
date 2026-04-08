import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { randomUUID } from 'node:crypto';
import { registerAdbTools } from '../tools/adb-tools.js';
import { registerIosTools } from '../tools/ios-tools.js';
import { registerSerialTools } from '../tools/serial-tools.js';
import { logger } from '../utils/logger.js';

export async function createServer(): Promise<McpServer> {
  const server = new McpServer(
    {
      name: '@your-scope/device-mcp',
      version: '1.0.0'
    },
    {
      instructions: 'Device management server for Android (ADB), iOS (go-ios), and Serial devices. Use adb-*, ios-*, and serial-* tools to interact with devices.'
    }
  );

  registerAdbTools(server);
  registerIosTools(server);
  registerSerialTools(server);

  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID()
  });

  await server.connect(transport);

  logger.info('Device MCP Server initialized with all tools');

  return server;
}