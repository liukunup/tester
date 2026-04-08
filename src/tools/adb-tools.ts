import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { DeviceFactory } from '../devices/factory/device-factory.js';
import { z } from 'zod';

const factory = new DeviceFactory();

export function registerAdbTools(server: McpServer): void {
  server.registerTool(
    'adb-list-devices',
    {
      title: 'List ADB Devices',
      description: 'List all connected Android devices via ADB',
      inputSchema: z.object({})
    },
    async () => {
      try {
        const strategy = factory.create('adb');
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
    'adb-device-info',
    {
      title: 'Get ADB Device Info',
      description: 'Get detailed information about an Android device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('adb');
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
    'adb-screenshot',
    {
      title: 'Take Screenshot',
      description: 'Capture screenshot from Android device as base64',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('adb');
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
    'adb-tap',
    {
      title: 'Tap Screen',
      description: 'Tap at screen coordinates',
      inputSchema: z.object({ deviceId: z.string(), x: z.number(), y: z.number() })
    },
    async ({ deviceId, x, y }) => {
      try {
        const strategy = factory.create('adb');
        if (!strategy.tap) throw new Error('tap not supported');
        await strategy.tap(deviceId, x, y);
        return { content: [{ type: 'text', text: `Tapped at (${x}, ${y})` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'adb-swipe',
    {
      title: 'Swipe Screen',
      description: 'Swipe from one point to another',
      inputSchema: z.object({
        deviceId: z.string(),
        x1: z.number(),
        y1: z.number(),
        x2: z.number(),
        y2: z.number()
      })
    },
    async ({ deviceId, x1, y1, x2, y2 }) => {
      try {
        const strategy = factory.create('adb');
        if (!strategy.swipe) throw new Error('swipe not supported');
        await strategy.swipe(deviceId, x1, y1, x2, y2);
        return { content: [{ type: 'text', text: `Swiped from (${x1},${y1}) to (${x2},${y2})` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'adb-text-input',
    {
      title: 'Input Text',
      description: 'Input text on Android device',
      inputSchema: z.object({ deviceId: z.string(), text: z.string() })
    },
    async ({ deviceId, text }) => {
      try {
        const strategy = factory.create('adb');
        if (!strategy.textInput) throw new Error('textInput not supported');
        await strategy.textInput(deviceId, text);
        return { content: [{ type: 'text', text: `Input: "${text}"` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'adb-shell',
    {
      title: 'Execute Shell Command',
      description: 'Execute shell command on Android device',
      inputSchema: z.object({ deviceId: z.string(), command: z.string() })
    },
    async ({ deviceId, command }) => {
      try {
        const strategy = factory.create('adb');
        if (!strategy.shell) throw new Error('shell not supported');
        const output = await strategy.shell(deviceId, command);
        return {
          content: [{ type: 'text', text: output }],
          structuredContent: { output }
        };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'adb-push',
    {
      title: 'Push File to Device',
      description: 'Push local file to Android device',
      inputSchema: z.object({
        deviceId: z.string(),
        localPath: z.string(),
        remotePath: z.string()
      })
    },
    async ({ deviceId, localPath, remotePath }) => {
      try {
        const strategy = factory.create('adb');
        if (!strategy.pushFile) throw new Error('pushFile not supported');
        await strategy.pushFile(deviceId, localPath, remotePath);
        return { content: [{ type: 'text', text: `Pushed ${localPath} to ${remotePath}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'adb-pull',
    {
      title: 'Pull File from Device',
      description: 'Pull file from Android device to local',
      inputSchema: z.object({
        deviceId: z.string(),
        remotePath: z.string(),
        localPath: z.string()
      })
    },
    async ({ deviceId, remotePath, localPath }) => {
      try {
        const strategy = factory.create('adb');
        if (!strategy.pullFile) throw new Error('pullFile not supported');
        await strategy.pullFile(deviceId, remotePath, localPath);
        return { content: [{ type: 'text', text: `Pulled ${remotePath} to ${localPath}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'adb-install',
    {
      title: 'Install APK',
      description: 'Install APK on Android device',
      inputSchema: z.object({ deviceId: z.string(), apkPath: z.string() })
    },
    async ({ deviceId, apkPath }) => {
      try {
        const strategy = factory.create('adb');
        if (!strategy.installApp) throw new Error('installApp not supported');
        await strategy.installApp(deviceId, apkPath);
        return { content: [{ type: 'text', text: `Installed ${apkPath}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'adb-uninstall',
    {
      title: 'Uninstall App',
      description: 'Uninstall app from Android device',
      inputSchema: z.object({ deviceId: z.string(), packageName: z.string() })
    },
    async ({ deviceId, packageName }) => {
      try {
        const strategy = factory.create('adb');
        if (!strategy.uninstallApp) throw new Error('uninstallApp not supported');
        await strategy.uninstallApp(deviceId, packageName);
        return { content: [{ type: 'text', text: `Uninstalled ${packageName}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'adb-list-apps',
    {
      title: 'List Installed Apps',
      description: 'List installed packages on Android device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('adb');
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
    'adb-screenrecord',
    {
      title: 'Record Screen',
      description: 'Record screen as MP4 video',
      inputSchema: z.object({ deviceId: z.string(), durationSecs: z.number().default(10) })
    },
    async ({ deviceId, durationSecs }) => {
      try {
        const strategy = factory.create('adb');
        if (!strategy.screenrecord) throw new Error('screenrecord not supported');
        const base64 = await strategy.screenrecord(deviceId, durationSecs);
        return {
          content: [{ type: 'text', text: `Recording complete (${base64.length} bytes)` }],
          structuredContent: { recording: base64, format: 'base64/mp4' }
        };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'adb-clear-app',
    {
      title: 'Clear App Data',
      description: 'Clear app data on Android device',
      inputSchema: z.object({ deviceId: z.string(), packageName: z.string() })
    },
    async ({ deviceId, packageName }) => {
      try {
        const strategy = factory.create('adb');
        if (!strategy.clearApp) throw new Error('clearApp not supported');
        await strategy.clearApp(deviceId, packageName);
        return { content: [{ type: 'text', text: `Cleared data for ${packageName}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'adb-start-app',
    {
      title: 'Launch App',
      description: 'Launch app on Android device',
      inputSchema: z.object({
        deviceId: z.string(),
        packageName: z.string(),
        activity: z.string().optional()
      })
    },
    async ({ deviceId, packageName, activity }) => {
      try {
        const strategy = factory.create('adb');
        if (!strategy.startApp) throw new Error('startApp not supported');
        await strategy.startApp(deviceId, packageName, activity);
        return { content: [{ type: 'text', text: `Launched ${packageName}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'adb-stop-app',
    {
      title: 'Force Stop App',
      description: 'Force stop app on Android device',
      inputSchema: z.object({ deviceId: z.string(), packageName: z.string() })
    },
    async ({ deviceId, packageName }) => {
      try {
        const strategy = factory.create('adb');
        if (!strategy.stopApp) throw new Error('stopApp not supported');
        await strategy.stopApp(deviceId, packageName);
        return { content: [{ type: 'text', text: `Stopped ${packageName}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'adb-logcat',
    {
      title: 'Get Logcat',
      description: 'Get logcat output from device',
      inputSchema: z.object({
        deviceId: z.string(),
        filter: z.string().optional(),
        count: z.number().default(100)
      })
    },
    async ({ deviceId, filter, count }) => {
      try {
        const strategy = factory.create('adb');
        if (!strategy.logcat) throw new Error('logcat not supported');
        const logs = await strategy.logcat(deviceId, filter, count);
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
    'adb-get-prop',
    {
      title: 'Get System Property',
      description: 'Get Android system property',
      inputSchema: z.object({ deviceId: z.string(), property: z.string() })
    },
    async ({ deviceId, property }) => {
      try {
        const strategy = factory.create('adb');
        if (!strategy.getPropValue) throw new Error('getPropValue not supported');
        const value = await strategy.getPropValue(deviceId, property);
        return {
          content: [{ type: 'text', text: `${property}: ${value}` }],
          structuredContent: { property, value }
        };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    'adb-set-prop',
    {
      title: 'Set System Property',
      description: 'Set Android system property (requires root)',
      inputSchema: z.object({
        deviceId: z.string(),
        property: z.string(),
        value: z.string()
      })
    },
    async ({ deviceId, property, value }) => {
      try {
        const strategy = factory.create('adb');
        if (!strategy.setProp) throw new Error('setProp not supported');
        await strategy.setProp(deviceId, property, value);
        return { content: [{ type: 'text', text: `Set ${property}=${value}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );
}