import type { DeviceStrategy, DeviceInfo, DeviceDetails } from '../interfaces/device.interface.js';
import { CommandRunner } from '../../utils/command-runner.js';
import { logger } from '../../utils/logger.js';

export class IosStrategy implements DeviceStrategy {
  readonly deviceType = 'ios' as const;

  private connected = false;

  async connect(): Promise<void> {
    this.connected = true;
    logger.info('iOS connected');
  }

  async disconnect(): Promise<void> {
    this.connected = false;
    logger.info('iOS disconnected');
  }

  isConnected(): boolean {
    return this.connected;
  }

  async listDevices(): Promise<DeviceInfo[]> {
    const output = await CommandRunner.runOrThrow('ios list devices');
    const devices: DeviceInfo[] = [];
    const lines = output.split('\n');

    for (const line of lines) {
      const idMatch = line.match(/DeviceID:\s*(\S+)/);
      const nameMatch = line.match(/DeviceName:\s*(.+)/);
      const statusMatch = line.match(/Status:\s*(\w+)/);
      
      if (idMatch && nameMatch) {
        devices.push({
          id: idMatch[1],
          type: 'ios',
          status: (statusMatch?.[1]?.toLowerCase() as DeviceInfo['status']) || 'offline',
          model: nameMatch[1].trim()
        });
      }
    }
    return devices;
  }

  async getDeviceInfo(deviceId: string): Promise<DeviceDetails> {
    const output = await CommandRunner.runOrThrow(`ios info --deviceId ${deviceId}`);
    
    return {
      id: deviceId,
      type: 'ios',
      status: 'online',
      properties: this.parseInfoOutput(output)
    };
  }

  private parseInfoOutput(output: string): Record<string, string> {
    const props: Record<string, string> = {};
    const lines = output.split('\n');
    
    for (const line of lines) {
      const [key, ...valueParts] = line.split(':');
      if (key && valueParts.length) {
        props[key.trim()] = valueParts.join(':').trim();
      }
    }
    return props;
  }

  async screenshot(deviceId: string): Promise<string> {
    const localPath = `/tmp/ios_screenshot_${Date.now()}.png`;
    try {
      await CommandRunner.runOrThrow(`ios screenshot --deviceId ${deviceId} --output "${localPath}"`);
      const { readFile } = await import('fs/promises');
      const buffer = await readFile(localPath);
      return buffer.toString('base64');
    } finally {
      await import('fs/promises').then(fs => fs.unlink(localPath).catch(() => {}));
    }
  }

  async pair(deviceId: string): Promise<void> {
    await CommandRunner.runOrThrow(`ios pair --deviceId ${deviceId}`);
  }

  async unpair(deviceId: string): Promise<void> {
    await CommandRunner.runOrThrow(`ios unpair --deviceId ${deviceId}`);
  }

  async connectDevice(deviceId: string): Promise<void> {
    await CommandRunner.runOrThrow(`ios connect --deviceId ${deviceId}`);
  }

  async disconnectDevice(deviceId: string): Promise<void> {
    await CommandRunner.runOrThrow(`ios disconnect --deviceId ${deviceId}`);
  }

  async listApps(deviceId: string): Promise<string[]> {
    const output = await CommandRunner.runOrThrow(`ios list apps --deviceId ${deviceId}`);
    return output.split('\n').filter(line => line.trim());
  }

  async installApp(deviceId: string, ipa: string): Promise<void> {
    await CommandRunner.runOrThrow(`ios install --deviceId ${deviceId} "${ipa}"`);
  }

  async uninstallApp(deviceId: string, bundleId: string): Promise<void> {
    await CommandRunner.runOrThrow(`ios uninstall --deviceId ${deviceId} ${bundleId}`);
  }

  async launchApp(deviceId: string, bundleId: string): Promise<void> {
    await CommandRunner.runOrThrow(`ios launch --deviceId ${deviceId} ${bundleId}`);
  }

  async killApp(deviceId: string, bundleId: string): Promise<void> {
    await CommandRunner.runOrThrow(`ios kill --deviceId ${deviceId} ${bundleId}`);
  }

  async syslog(deviceId: string, count = 100): Promise<string> {
    return CommandRunner.runOrThrow(`ios syslog --deviceId ${deviceId} --count ${count}`);
  }

  async forward(deviceId: string, localPort: number, remotePort: number): Promise<void> {
    await CommandRunner.runOrThrow(`ios forward --deviceId ${deviceId} ${localPort} ${remotePort}`);
  }
}