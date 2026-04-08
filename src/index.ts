import { createServer } from './server/mcp-server.js';

const server = await createServer();
console.log('Device MCP Server started');