import type { DeviceStrategy, DeviceInfo, DeviceDetails } from '../interfaces/device.interface.js';
import { CommandRunner } from '../../utils/command-runner.js';
import { logger } from '../../utils/logger.js';

export class AdbStrategy implements DeviceStrategy {
  readonly deviceType = 'adb' as const;

  private connected = false;

  async connect(): Promise<void> {
    this.connected = true;
    logger.info('ADB connected');
  }

  async disconnect(): Promise<void> {
    this.connected = false;
    logger.info('ADB disconnected');
  }

  isConnected(): boolean {
    return this.connected;
  }

  async listDevices(): Promise<DeviceInfo[]> {
    const output = await CommandRunner.runOrThrow('adb devices -l');
    const devices: DeviceInfo[] = [];
    const lines = output.split('\n').filter(line => line.trim() && !line.includes('List of devices'));

    for (const line of lines) {
      const parts = line.split(/\s+/);
      if (parts.length >= 2) {
        const id = parts[0];
        const status = parts[1] as DeviceInfo['status'];
        const deviceInfo: DeviceInfo = { id, type: 'adb', status };
        
        const modelMatch = line.match(/model:(\S+)/);
        const deviceMatch = line.match(/device:(\S+)/);
        if (modelMatch) deviceInfo.model = modelMatch[1];
        if (deviceMatch) deviceInfo.manufacturer = deviceMatch[1];
        
        devices.push(deviceInfo);
      }
    }
    return devices;
  }

  async getDeviceInfo(deviceId: string): Promise<DeviceDetails> {
    const [model, manufacturer, osVersion, serial] = await Promise.all([
      this.getProp(deviceId, 'ro.product.model'),
      this.getProp(deviceId, 'ro.product.manufacturer'),
      this.getProp(deviceId, 'ro.build.version.release'),
      this.getProp(deviceId, 'ro.serialno')
    ]);

    return {
      id: deviceId,
      type: 'adb',
      status: 'online',
      model,
      manufacturer,
      osVersion,
      serialNumber: serial,
      properties: { model, manufacturer, osVersion, serial }
    };
  }

  private async getProp(deviceId: string, prop: string): Promise<string> {
    try {
      return await CommandRunner.runOrThrow(`adb -s ${deviceId} shell getprop ${prop}`);
    } catch {
      return 'unknown';
    }
  }

  async shell(deviceId: string, command: string): Promise<string> {
    return CommandRunner.runOrThrow(`adb -s ${deviceId} shell "${command}"`);
  }

  async screenshot(deviceId: string): Promise<string> {
    const localPath = `/tmp/screenshot_${Date.now()}.png`;
    try {
      await CommandRunner.runOrThrow(`adb -s ${deviceId} exec-out screencap -p > "${localPath}"`);
      const { readFile } = await import('fs/promises');
      const buffer = await readFile(localPath);
      return buffer.toString('base64');
    } finally {
      await import('fs/promises').then(fs => fs.unlink(localPath).catch(() => {}));
    }
  }

  async tap(deviceId: string, x: number, y: number): Promise<void> {
    await CommandRunner.runOrThrow(`adb -s ${deviceId} shell input tap ${x} ${y}`);
  }

  async swipe(deviceId: string, x1: number, y1: number, x2: number, y2: number): Promise<void> {
    await CommandRunner.runOrThrow(`adb -s ${deviceId} shell input swipe ${x1} ${y1} ${x2} ${y2}`);
  }

  async textInput(deviceId: string, text: string): Promise<void> {
    const escaped = text.replace(/'/g, "'\\''");
    await CommandRunner.runOrThrow(`adb -s ${deviceId} shell input text '${escaped}'`);
  }

  async pushFile(deviceId: string, local: string, remote: string): Promise<void> {
    await CommandRunner.runOrThrow(`adb -s ${deviceId} push "${local}" "${remote}"`);
  }

  async pullFile(deviceId: string, remote: string, local: string): Promise<void> {
    await CommandRunner.runOrThrow(`adb -s ${deviceId} pull "${remote}" "${local}"`);
  }

  async installApp(deviceId: string, apk: string): Promise<void> {
    await CommandRunner.runOrThrow(`adb -s ${deviceId} install -r "${apk}"`);
  }

  async uninstallApp(deviceId: string, packageName: string): Promise<void> {
    await CommandRunner.runOrThrow(`adb -s ${deviceId} uninstall ${packageName}`);
  }

  async listApps(deviceId: string): Promise<string[]> {
    const output = await this.shell(deviceId, 'pm list packages');
    return output.split('\n')
      .map(line => line.replace('package:', '').trim())
      .filter(Boolean);
  }

  async screenrecord(deviceId: string, durationSecs: number): Promise<string> {
    const localPath = `/tmp/screenrecord_${Date.now()}.mp4`;
    try {
      const command = `adb -s ${deviceId} exec-out screenrecord --time-limit ${durationSecs} > "${localPath}"`;
      await CommandRunner.runOrThrow(command);
      const { readFile } = await import('fs/promises');
      const buffer = await readFile(localPath);
      return buffer.toString('base64');
    } finally {
      await import('fs/promises').then(fs => fs.unlink(localPath).catch(() => {}));
    }
  }

  async clearApp(deviceId: string, packageName: string): Promise<void> {
    await CommandRunner.runOrThrow(`adb -s ${deviceId} shell pm clear ${packageName}`);
  }

  async startApp(deviceId: string, packageName: string, activity?: string): Promise<void> {
    const component = activity ? `${packageName}/${activity}` : packageName;
    await CommandRunner.runOrThrow(`adb -s ${deviceId} shell am start -n ${component}`);
  }

  async stopApp(deviceId: string, packageName: string): Promise<void> {
    await CommandRunner.runOrThrow(`adb -s ${deviceId} shell am force-stop ${packageName}`);
  }

  async logcat(deviceId: string, filter?: string, count = 100): Promise<string> {
    const filterArg = filter ? ` ${filter}` : '';
    return CommandRunner.runOrThrow(`adb -s ${deviceId} logcat -d -m ${count}${filterArg}`);
  }

  async getPropValue(deviceId: string, property: string): Promise<string> {
    return this.getProp(deviceId, property);
  }

  async setProp(deviceId: string, property: string, value: string): Promise<void> {
    await CommandRunner.runOrThrow(`adb -s ${deviceId} shell setprop ${property} "${value}"`);
  }


  async connectDevice(host: string, port = 5555): Promise<void> {
    await CommandRunner.runOrThrow(`adb connect ${host}:${port}`);
  }

  async disconnectHost(host?: string): Promise<void> {
    const target = host ? ` ${host}` : '';
    await CommandRunner.runOrThrow(`adb disconnect${target}`);
  }

  async forwardAdd(local: string, remote: string, noRebind = false): Promise<void> {
    const flag = noRebind ? '--no-rebind' : '';
    await CommandRunner.runOrThrow(`adb forward ${flag} ${local} ${remote}`);
  }

  async forwardList(): Promise<string[]> {
    const output = await CommandRunner.runOrThrow('adb forward --list');
    return output.split('\n').filter(line => line.trim());
  }

  async forwardRemove(local: string): Promise<void> {
    await CommandRunner.runOrThrow(`adb forward --remove ${local}`);
  }

  async reverseAdd(remote: string, local: string, noRebind = false): Promise<void> {
    const flag = noRebind ? '--no-rebind' : '';
    await CommandRunner.runOrThrow(`adb reverse ${flag} ${remote} ${local}`);
  }

  async reverseList(): Promise<string[]> {
    const output = await CommandRunner.runOrThrow('adb reverse --list');
    return output.split('\n').filter(line => line.trim());
  }

  async reverseRemove(remote: string): Promise<void> {
    await CommandRunner.runOrThrow(`adb reverse --remove ${remote}`);
  }

  async pairHost(host: string, port = 5555, pairingCode?: string): Promise<void> {
    const codeArg = pairingCode ? ` ${pairingCode}` : '';
    await CommandRunner.runOrThrow(`adb pair ${host}:${port}${codeArg}`);
  }

  async getSerialno(): Promise<string> {
    return CommandRunner.runOrThrow('adb get-serialno');
  }

  async getState(): Promise<string> {
    return CommandRunner.runOrThrow('adb get-state');
  }

  async reboot(mode?: string): Promise<void> {
    const target = mode ? ` ${mode}` : '';
    await CommandRunner.runOrThrow(`adb reboot${target}`);
  }

  async tcpip(port: number): Promise<void> {
    await CommandRunner.runOrThrow(`adb tcpip ${port}`);
  }

  async root(): Promise<void> {
    await CommandRunner.runOrThrow('adb root');
  }

  async unroot(): Promise<void> {
    await CommandRunner.runOrThrow('adb unroot');
  }

  async startServer(): Promise<void> {
    await CommandRunner.runOrThrow('adb start-server');
  }

  async killServer(): Promise<void> {
    await CommandRunner.runOrThrow('adb kill-server');
  }
}