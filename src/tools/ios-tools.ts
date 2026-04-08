import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { DeviceFactory } from '../devices/factory/device-factory.js';
import { z } from 'zod';

const factory = new DeviceFactory();

export function registerIosTools(server: McpServer): void {
  server.registerTool(
    'ios-list-devices',
    {
      title: 'List iOS Devices',
      description: 'List all connected iOS devices via go-ios',
      inputSchema: z.object({})
    },
    async () => {
      try {
        const strategy = factory.create('ios');
        const devices = await strategy.listDevices();
        return {
          content: [{ type: 'text', text: JSON.stringify(devices, null, 2) }],
          structuredContent: { devices }
        };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'ios-device-info',
    {
      title: 'Get iOS Device Info',
      description: 'Get detailed information about an iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('ios');
        const info = await strategy.getDeviceInfo(deviceId);
        return {
          content: [{ type: 'text', text: JSON.stringify(info, null, 2) }],
          structuredContent: info
        };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'ios-screenshot',
    {
      title: 'Take iOS Screenshot',
      description: 'Capture screenshot from iOS device as base64',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.screenshot) throw new Error('screenshot not supported');
        const base64 = await strategy.screenshot(deviceId);
        return {
          content: [{ type: 'text', text: `Screenshot captured (${base64.length} bytes)` }],
          structuredContent: { screenshot: base64, format: 'base64/png' }
        };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'ios-pair',
    {
      title: 'Pair iOS Device',
      description: 'Pair iOS device for debugging',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.pair) throw new Error('pair not supported');
        await strategy.pair(deviceId);
        return { content: [{ type: 'text', text: `Paired with device ${deviceId}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'ios-unpair',
    {
      title: 'Unpair iOS Device',
      description: 'Unpair iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.unpair) throw new Error('unpair not supported');
        await strategy.unpair(deviceId);
        return { content: [{ type: 'text', text: `Unpaired device ${deviceId}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'ios-connect',
    {
      title: 'Connect iOS Device',
      description: 'Connect to iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.connectDevice) throw new Error('connectDevice not supported');
        await strategy.connectDevice(deviceId);
        return { content: [{ type: 'text', text: `Connected to device ${deviceId}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'ios-disconnect',
    {
      title: 'Disconnect iOS Device',
      description: 'Disconnect from iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.disconnectDevice) throw new Error('disconnectDevice not supported');
        await strategy.disconnectDevice(deviceId);
        return { content: [{ type: 'text', text: `Disconnected from device ${deviceId}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'ios-list-apps',
    {
      title: 'List iOS Apps',
      description: 'List installed apps on iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.listApps) throw new Error('listApps not supported');
        const apps = await strategy.listApps(deviceId);
        return {
          content: [{ type: 'text', text: apps.join('\n') }],
          structuredContent: { apps }
        };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'ios-install',
    {
      title: 'Install iOS App',
      description: 'Install IPA on iOS device',
      inputSchema: z.object({ deviceId: z.string(), ipaPath: z.string() })
    },
    async ({ deviceId, ipaPath }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.installApp) throw new Error('installApp not supported');
        await strategy.installApp(deviceId, ipaPath);
        return { content: [{ type: 'text', text: `Installed ${ipaPath}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'ios-uninstall',
    {
      title: 'Uninstall iOS App',
      description: 'Uninstall app from iOS device',
      inputSchema: z.object({ deviceId: z.string(), bundleId: z.string() })
    },
    async ({ deviceId, bundleId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.uninstallApp) throw new Error('uninstallApp not supported');
        await strategy.uninstallApp(deviceId, bundleId);
        return { content: [{ type: 'text', text: `Uninstalled ${bundleId}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'ios-launch',
    {
      title: 'Launch iOS App',
      description: 'Launch app on iOS device',
      inputSchema: z.object({ deviceId: z.string(), bundleId: z.string() })
    },
    async ({ deviceId, bundleId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.launchApp) throw new Error('launchApp not supported');
        await strategy.launchApp(deviceId, bundleId);
        return { content: [{ type: 'text', text: `Launched ${bundleId}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'ios-kill',
    {
      title: 'Kill iOS App',
      description: 'Kill running app on iOS device',
      inputSchema: z.object({ deviceId: z.string(), bundleId: z.string() })
    },
    async ({ deviceId, bundleId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.killApp) throw new Error('killApp not supported');
        await strategy.killApp(deviceId, bundleId);
        return { content: [{ type: 'text', text: `Killed ${bundleId}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'ios-syslog',
    {
      title: 'Get iOS Syslog',
      description: 'Get system log from iOS device',
      inputSchema: z.object({ deviceId: z.string(), count: z.number().default(100) })
    },
    async ({ deviceId, count }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.syslog) throw new Error('syslog not supported');
        const logs = await strategy.syslog(deviceId, count);
        return {
          content: [{ type: 'text', text: logs }],
          structuredContent: { logs }
        };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'ios-forward',
    {
      title: 'Forward iOS Ports',
      description: 'Forward local port to iOS device',
      inputSchema: z.object({
        deviceId: z.string(),
        localPort: z.number(),
        remotePort: z.number()
      })
    },
    async ({ deviceId, localPort, remotePort }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.forward) throw new Error('forward not supported');
        await strategy.forward(deviceId, localPort, remotePort);
        return { content: [{ type: 'text', text: `Forwarded localhost:${localPort} to device:${remotePort}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );
}