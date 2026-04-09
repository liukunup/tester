import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { DeviceFactory } from '../devices/factory/device-factory.js';
import { z } from 'zod';

const factory = new DeviceFactory();

export function registerSerialTools(server: McpServer): void {
  server.registerTool(
    'serial-list-ports',
    {
      title: 'List Serial Ports',
      description: 'List all available serial ports',
      inputSchema: z.object({})
    },
    async () => {
      try {
        const strategy = factory.create('serial');
        const devices = await strategy.listDevices();
        return {
          content: [{ type: 'text', text: JSON.stringify(devices, null, 2) }],
          structuredContent: { ports: devices }
        };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'serial-open',
    {
      title: 'Open Serial Port',
      description: 'Open a serial port connection',
      inputSchema: z.object({
        port: z.string(),
        baudRate: z.number().default(9600)
      })
    },
    async ({ port, baudRate }) => {
      try {
        const strategy = factory.create('serial');
        if (!strategy.openPort) throw new Error('openPort not supported');
        await strategy.openPort(port, baudRate);
        return { content: [{ type: 'text', text: `Opened ${port} at ${baudRate} baud` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'serial-close',
    {
      title: 'Close Serial Port',
      description: 'Close a serial port connection',
      inputSchema: z.object({ port: z.string() })
    },
    async ({ port }) => {
      try {
        const strategy = factory.create('serial');
        if (!strategy.closePort) throw new Error('closePort not supported');
        await strategy.closePort(port);
        return { content: [{ type: 'text', text: `Closed ${port}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'serial-write',
    {
      title: 'Write to Serial Port',
      description: 'Write data to serial port',
      inputSchema: z.object({
        port: z.string(),
        data: z.string(),
        encoding: z.string().default('utf8')
      })
    },
    async ({ port, data, encoding }) => {
      try {
        const strategy = factory.create('serial');
        if (!strategy.writeData) throw new Error('writeData not supported');
        await strategy.writeData(port, data, encoding);
        return { content: [{ type: 'text', text: `Wrote ${data.length} bytes to ${port}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'serial-read',
    {
      title: 'Read from Serial Port',
      description: 'Read data from serial port',
      inputSchema: z.object({
        port: z.string(),
        count: z.number().optional(),
        timeout: z.number().default(1000)
      })
    },
    async ({ port, count, timeout }) => {
      try {
        const strategy = factory.create('serial');
        if (!strategy.readData) throw new Error('readData not supported');
        const data = await strategy.readData(port, count, timeout);
        return {
          content: [{ type: 'text', text: data }],
          structuredContent: { data, bytesRead: data.length }
        };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'serial-flush',
    {
      title: 'Flush Serial Port',
      description: 'Flush serial port buffers',
      inputSchema: z.object({ port: z.string() })
    },
    async ({ port }) => {
      try {
        const strategy = factory.create('serial');
        if (!strategy.flush) throw new Error('flush not supported');
        await strategy.flush(port);
        return { content: [{ type: 'text', text: `Flushed ${port}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'serial-port-info',
    {
      title: 'Get Serial Port Info',
      description: 'Get serial port configuration info',
      inputSchema: z.object({ port: z.string() })
    },
    async ({ port }) => {
      try {
        const strategy = factory.create('serial');
        if (!strategy.getPortInfo) throw new Error('getPortInfo not supported');
        const info = await strategy.getPortInfo(port);
        return {
          content: [{ type: 'text', text: JSON.stringify(info, null, 2) }],
          structuredContent: info
        };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );
}