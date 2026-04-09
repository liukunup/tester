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
      const nameMatch = line.match(/DeviceName:\s*([^\s]+.*?)(?:\s+Status:|$)/);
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

  async forwardPorts(deviceId: string, localPort: number, remotePort: number): Promise<void> {
    await CommandRunner.runOrThrow(`ios forward --deviceId ${deviceId} ${localPort} ${remotePort}`);
  }

  async getInfo(type: 'display' | 'lockdown' = 'display'): Promise<Record<string, string>> {
    const output = await CommandRunner.runOrThrow(`ios info ${type}`);
    return this.parseInfoOutput(output);
  }

  async batteryCheck(deviceId: string): Promise<Record<string, string>> {
    const output = await CommandRunner.runOrThrow(`ios batterycheck --deviceId ${deviceId}`);
    return this.parseInfoOutput(output);
  }

  async reboot(deviceId: string): Promise<void> {
    await CommandRunner.runOrThrow(`ios reboot --deviceId ${deviceId}`);
  }

  async sysmontap(deviceId: string): Promise<Record<string, string>> {
    const output = await CommandRunner.runOrThrow(`ios sysmontap --deviceId ${deviceId}`);
    return this.parseInfoOutput(output);
  }

  async getDeviceName(deviceId: string): Promise<string> {
    return CommandRunner.runOrThrow(`ios devicename --deviceId ${deviceId}`);
  }

  async getLanguage(deviceId: string): Promise<string> {
    return CommandRunner.runOrThrow(`ios lang --deviceId ${deviceId}`);
  }

  async setLanguage(deviceId: string, locale?: string, lang?: string): Promise<void> {
    const args: string[] = [`--deviceId ${deviceId}`];
    if (locale) args.push(`--setlocale=${locale}`);
    if (lang) args.push(`--setlang=${lang}`);
    await CommandRunner.runOrThrow(`ios lang ${args.join(' ')}`);
  }

  async setLocation(deviceId: string, lat: number, lon: number): Promise<void> {
    await CommandRunner.runOrThrow(`ios setlocation --deviceId ${deviceId} --lat=${lat} --lon=${lon}`);
  }

  async resetLocation(deviceId: string): Promise<void> {
    await CommandRunner.runOrThrow(`ios resetlocation --deviceId ${deviceId}`);
  }

  async accessibility(deviceId: string, fontSize?: number): Promise<string> {
    const args = fontSize ? ` --deviceId ${deviceId} --font=${fontSize}` : ` --deviceId ${deviceId}`;
    return CommandRunner.runOrThrow(`ios ax${args}`);
  }

  async diagnostics(deviceId: string): Promise<string> {
    return CommandRunner.runOrThrow(`ios diagnostics list --deviceId ${deviceId}`);
  }

  async diskSpace(deviceId: string): Promise<Record<string, string>> {
    const output = await CommandRunner.runOrThrow(`ios diskspace --deviceId ${deviceId}`);
    return this.parseInfoOutput(output);
  }

  async mobilegestalt(deviceId: string, keys: string[]): Promise<Record<string, string>> {
    const output = await CommandRunner.runOrThrow(`ios mobilegestalt --deviceId ${deviceId} ${keys.join(' ')}`);
    return this.parseInfoOutput(output);
  }

  async lockdown(deviceId: string, key?: string, domain?: string): Promise<string> {
    const args = [`--deviceId ${deviceId}`];
    if (key) args.push(key);
    if (domain) args.push(`--domain=${domain}`);
    return CommandRunner.runOrThrow(`ios lockdown get ${args.join(' ')}`);
  }

  async pcap(deviceId: string, pid?: number, process?: string): Promise<string> {
    const args = [`--deviceId ${deviceId}`];
    if (pid) args.push(`--pid=${pid}`);
    if (process) args.push(`--process=${process}`);
    return CommandRunner.runOrThrow(`ios pcap ${args.join(' ')}`);
  }

  async getDate(deviceId: string): Promise<string> {
    return CommandRunner.runOrThrow(`ios date --deviceId ${deviceId}`);
  }

  async readPair(): Promise<string> {
    return CommandRunner.runOrThrow('ios readpair');
  }

  async runWda(deviceId: string, bundleId?: string, testRunnerBundleId?: string): Promise<string> {
    const args = [`--deviceId ${deviceId}`];
    if (bundleId) args.push(`--bundleid=${bundleId}`);
    if (testRunnerBundleId) args.push(`--testrunnerbundleid=${testRunnerBundleId}`);
    return CommandRunner.runOrThrow(`ios wda ${args.join(' ')}`);
  }

  async dproxy(deviceId: string, mode?: string, iface?: string): Promise<string> {
    const args = [`--deviceId ${deviceId}`];
    if (mode) args.push(`--mode=${mode}`);
    if (iface) args.push(`--iface=${iface}`);
    return CommandRunner.runOrThrow(`ios dproxy ${args.join(' ')}`);
  }
}