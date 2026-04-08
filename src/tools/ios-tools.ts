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
        if (!strategy.forwardPorts) throw new Error('forwardPorts not supported');
        await strategy.forwardPorts(deviceId, localPort, remotePort);
        return { content: [{ type: 'text', text: `Forwarded localhost:${localPort} to device:${remotePort}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-info - Extended device info
  server.registerTool(
    'ios-info',
    {
      title: 'Get iOS Extended Info',
      description: 'Get extended device information (display or lockdown)',
      inputSchema: z.object({ deviceId: z.string(), type: z.enum(['display', 'lockdown']).optional() })
    },
    async ({ deviceId, type }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.getInfo) throw new Error('getInfo not supported');
        const info = await strategy.getInfo(type);
        return { content: [{ type: 'text', text: JSON.stringify(info, null, 2) }], structuredContent: info };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-battery - Battery information
  server.registerTool(
    'ios-battery',
    {
      title: 'Get iOS Battery Info',
      description: 'Get battery information from iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.batteryCheck) throw new Error('batteryCheck not supported');
        const info = await strategy.batteryCheck(deviceId);
        return { content: [{ type: 'text', text: JSON.stringify(info, null, 2) }], structuredContent: info };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-reboot - Reboot device
  server.registerTool(
    'ios-reboot',
    {
      title: 'Reboot iOS Device',
      description: 'Reboot the iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.reboot) throw new Error('reboot not supported');
        await strategy.reboot(deviceId);
        return { content: [{ type: 'text', text: `Rebooted device ${deviceId}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-sysmontap - System stats
  server.registerTool(
    'ios-sysmontap',
    {
      title: 'Get iOS System Stats',
      description: 'Get system statistics (CPU, memory) from iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.sysmontap) throw new Error('sysmontap not supported');
        const stats = await strategy.sysmontap(deviceId);
        return { content: [{ type: 'text', text: JSON.stringify(stats, null, 2) }], structuredContent: stats };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-devicename - Get device name
  server.registerTool(
    'ios-devicename',
    {
      title: 'Get iOS Device Name',
      description: 'Get the name of the iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.getDeviceName) throw new Error('getDeviceName not supported');
        const name = await strategy.getDeviceName(deviceId);
        return { content: [{ type: 'text', text: name }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-lang - Get/set language
  server.registerTool(
    'ios-lang',
    {
      title: 'Get/Set iOS Language',
      description: 'Get or set language/locale on iOS device',
      inputSchema: z.object({ deviceId: z.string(), locale: z.string().optional(), lang: z.string().optional() })
    },
    async ({ deviceId, locale, lang }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.getLanguage || !strategy.setLanguage) throw new Error('lang not supported');
        if (locale || lang) {
          await strategy.setLanguage(deviceId, locale, lang);
          return { content: [{ type: 'text', text: `Language set for device ${deviceId}` }] };
        }
        const current = await strategy.getLanguage(deviceId);
        return { content: [{ type: 'text', text: current }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-setlocation - Set GPS location
  server.registerTool(
    'ios-setlocation',
    {
      title: 'Set iOS Location',
      description: 'Set GPS location on iOS device',
      inputSchema: z.object({ deviceId: z.string(), lat: z.number(), lon: z.number() })
    },
    async ({ deviceId, lat, lon }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.setLocation) throw new Error('setLocation not supported');
        await strategy.setLocation(deviceId, lat, lon);
        return { content: [{ type: 'text', text: `Location set to ${lat}, ${lon}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-resetlocation - Reset location
  server.registerTool(
    'ios-resetlocation',
    {
      title: 'Reset iOS Location',
      description: 'Reset GPS location to actual position on iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.resetLocation) throw new Error('resetLocation not supported');
        await strategy.resetLocation(deviceId);
        return { content: [{ type: 'text', text: `Location reset for device ${deviceId}` }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-ax - Accessibility inspector
  server.registerTool(
    'ios-ax',
    {
      title: 'iOS Accessibility Inspector',
      description: 'Run accessibility inspector on iOS device',
      inputSchema: z.object({ deviceId: z.string(), fontSize: z.number().optional() })
    },
    async ({ deviceId, fontSize }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.accessibility) throw new Error('accessibility not supported');
        const result = await strategy.accessibility(deviceId, fontSize);
        return { content: [{ type: 'text', text: result }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-diagnostics - List diagnostic info
  server.registerTool(
    'ios-diagnostics',
    {
      title: 'Get iOS Diagnostics',
      description: 'List diagnostic information from iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.diagnostics) throw new Error('diagnostics not supported');
        const info = await strategy.diagnostics(deviceId);
        return { content: [{ type: 'text', text: info }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-diskspace - Disk space info
  server.registerTool(
    'ios-diskspace',
    {
      title: 'Get iOS Disk Space',
      description: 'Get disk space information from iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.diskSpace) throw new Error('diskSpace not supported');
        const info = await strategy.diskSpace(deviceId);
        return { content: [{ type: 'text', text: JSON.stringify(info, null, 2) }], structuredContent: info };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-mobilegestalt - Query mobilegestalt keys
  server.registerTool(
    'ios-mobilegestalt',
    {
      title: 'Query iOS Mobilegestalt',
      description: 'Query mobilegestalt keys on iOS device',
      inputSchema: z.object({ deviceId: z.string(), keys: z.array(z.string()) })
    },
    async ({ deviceId, keys }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.mobilegestalt) throw new Error('mobilegestalt not supported');
        const result = await strategy.mobilegestalt(deviceId, keys);
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }], structuredContent: result };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-lockdown - Query lockdown values
  server.registerTool(
    'ios-lockdown',
    {
      title: 'Query iOS Lockdown',
      description: 'Query lockdown values from iOS device',
      inputSchema: z.object({ deviceId: z.string(), key: z.string().optional(), domain: z.string().optional() })
    },
    async ({ deviceId, key, domain }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.lockdown) throw new Error('lockdown not supported');
        const result = await strategy.lockdown(deviceId, key, domain);
        return { content: [{ type: 'text', text: result }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-pcap - Start packet capture
  server.registerTool(
    'ios-pcap',
    {
      title: 'Start iOS Packet Capture',
      description: 'Start packet capture on iOS device',
      inputSchema: z.object({ deviceId: z.string(), pid: z.number().optional(), process: z.string().optional() })
    },
    async ({ deviceId, pid, process }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.pcap) throw new Error('pcap not supported');
        const result = await strategy.pcap(deviceId, pid, process);
        return { content: [{ type: 'text', text: result }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-date - Get device date
  server.registerTool(
    'ios-date',
    {
      title: 'Get iOS Date',
      description: 'Get current date from iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.getDate) throw new Error('getDate not supported');
        const date = await strategy.getDate(deviceId);
        return { content: [{ type: 'text', text: date }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-readpair - Dump pair record info
  server.registerTool(
    'ios-readpair',
    {
      title: 'Read iOS Pair Record',
      description: 'Dump pair record information',
      inputSchema: z.object({})
    },
    async () => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.readPair) throw new Error('readPair not supported');
        const result = await strategy.readPair();
        return { content: [{ type: 'text', text: result }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-wda - WebDriverAgent runner
  server.registerTool(
    'ios-wda',
    {
      title: 'Run iOS WebDriverAgent',
      description: 'Run WebDriverAgent on iOS device',
      inputSchema: z.object({ deviceId: z.string(), bundleId: z.string().optional(), testRunnerBundleId: z.string().optional() })
    },
    async ({ deviceId, bundleId, testRunnerBundleId }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.runWda) throw new Error('runWda not supported');
        const result = await strategy.runWda(deviceId, bundleId, testRunnerBundleId);
        return { content: [{ type: 'text', text: result }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ios-dproxy - Reverse engineering proxy
  server.registerTool(
    'ios-dproxy',
    {
      title: 'Run iOS DProxy',
      description: 'Run reverse engineering proxy on iOS device',
      inputSchema: z.object({ deviceId: z.string(), mode: z.string().optional(), iface: z.string().optional() })
    },
    async ({ deviceId, mode, iface }) => {
      try {
        const strategy = factory.create('ios');
        if (!strategy.dproxy) throw new Error('dproxy not supported');
        const result = await strategy.dproxy(deviceId, mode, iface);
        return { content: [{ type: 'text', text: result }] };
      } catch (error) {
        return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );
}