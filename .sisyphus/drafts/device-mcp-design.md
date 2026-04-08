# Draft: Device Management MCP Server

## Requirements (to be confirmed)
- TypeScript MCP server for device management
- ADB (Android Debug Bridge) wrapper
- go-ios wrapper
- Serial port communication wrapper
- Common commands using design patterns
- Packaging and upload to market

## MCP SDK Understanding (TypeScript)
```typescript
import { McpServer } from '@modelcontextprotocol/server';
import { NodeStreamableHTTPServerTransport } from '@modelcontextprotocol/node';
import * as z from 'zod/v4';

const server = new McpServer({ name: 'my-server', version: '1.0.0' });
const transport = new NodeStreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID()
});
await server.connect(transport);

server.registerTool('tool-name', {
    title: 'Tool Title',
    description: 'Tool description',
    inputSchema: z.object({ param: z.string() })
}, async ({ param }) => {
    return {
        content: [{ type: 'text', text: result }],
        structuredContent: { result }
    };
});
```

## Decisions Confirmed
- **Package Target**: npm + GitHub Packages
- **ADB Commands**: All common commands (device info, screen/input, app management)
- **go-ios Commands**: All common commands (device info, app management, screen/data)
- **Serial Port**: Basic serial only (port discovery, read, write, configuration)
- **Design Patterns**: Strategy + Factory (Strategy for operations, Factory for device instances)

## Scope Boundaries
- IN: MCP server implementation with Strategy/Factory patterns, ADB wrapper, go-ios wrapper, Serial wrapper, npm + GitHub Packages publishing
- EXCLUDE: Modbus/industrial protocols, TDD tests (QA via agent-executed scenarios)
