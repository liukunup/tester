import { describe, it, expect, vi, beforeEach } from 'vitest';
import { IosStrategy } from '../src/devices/strategies/ios.strategy.js';

vi.mock('fs/promises', () => ({
  readFile: vi.fn().mockResolvedValue(Buffer.from('fake-image-data')),
  unlink: vi.fn().mockResolvedValue(undefined)
}));

vi.mock('../src/utils/command-runner.js', () => ({
  CommandRunner: {
    runOrThrow: vi.fn()
  }
}));

vi.mock('../src/utils/logger.js', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn()
  }
}));

import { CommandRunner } from '../src/utils/command-runner.js';

describe('IosStrategy', () => {
  let strategy: IosStrategy;

  beforeEach(() => {
    strategy = new IosStrategy();
    vi.clearAllMocks();
  });

  describe('connect', () => {
    it('should set connected to true', async () => {
      await strategy.connect();
      expect(strategy.isConnected()).toBe(true);
    });
  });

  describe('disconnect', () => {
    it('should set connected to false', async () => {
      await strategy.connect();
      await strategy.disconnect();
      expect(strategy.isConnected()).toBe(false);
    });
  });

  describe('listDevices', () => {
    it('should parse ios list devices output correctly', async () => {
      const mockOutput = 'DeviceID: 00001234-00005A678901234A DeviceName: iPhone 15 Pro Status: online\nDeviceID: 00005678-00009ABCDEF012B DeviceName: iPhone 14 Status: offline';
      
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue(mockOutput);

      const devices = await strategy.listDevices();

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('ios list devices');
      expect(devices).toHaveLength(2);
      expect(devices[0]).toEqual({
        id: '00001234-00005A678901234A',
        type: 'ios',
        status: 'online',
        model: 'iPhone 15 Pro'
      });
      expect(devices[1]).toEqual({
        id: '00005678-00009ABCDEF012B',
        type: 'ios',
        status: 'offline',
        model: 'iPhone 14'
      });
    });

    it('should handle empty output', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      const devices = await strategy.listDevices();
      expect(devices).toHaveLength(0);
    });
  });

  describe('getDeviceInfo', () => {
    it('should get device info via ios info', async () => {
      const mockOutput = `DeviceName: iPhone 15 Pro
ProductVersion: 17.0
BuildVersion: 21A342
SerialNumber: 1234567890`;
      
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue(mockOutput);

      const info = await strategy.getDeviceInfo('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios info --deviceId 00001234-00005A678901234A'
      );
      expect(info).toEqual({
        id: '00001234-00005A678901234A',
        type: 'ios',
        status: 'online',
        properties: {
          DeviceName: 'iPhone 15 Pro',
          ProductVersion: '17.0',
          BuildVersion: '21A342',
          SerialNumber: '1234567890'
        }
      });
    });
  });

  describe('screenshot', () => {
    it('should capture screenshot and return base64', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');
      const { readFile } = await import('fs/promises');
      vi.mocked(readFile).mockResolvedValue(Buffer.from('image'));

      const result = await strategy.screenshot('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        expect.stringMatching(/ios screenshot --deviceId 00001234-00005A678901234A --output/)
      );
      expect(result).toBe('aW1hZ2U=');
    });

    it('should cleanup temp file after screenshot', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');
      const { unlink } = await import('fs/promises');

      await strategy.screenshot('00001234-00005A678901234A');

      expect(unlink).toHaveBeenCalled();
    });
  });

  describe('pair', () => {
    it('should pair device with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.pair('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios pair --deviceId 00001234-00005A678901234A'
      );
    });
  });

  describe('unpair', () => {
    it('should unpair device with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.unpair('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios unpair --deviceId 00001234-00005A678901234A'
      );
    });
  });

  describe('connectDevice', () => {
    it('should connect to device with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.connectDevice('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios connect --deviceId 00001234-00005A678901234A'
      );
    });
  });

  describe('disconnectDevice', () => {
    it('should disconnect device with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.disconnectDevice('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios disconnect --deviceId 00001234-00005A678901234A'
      );
    });
  });

  describe('installApp', () => {
    it('should install app with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('Success');

      await strategy.installApp('00001234-00005A678901234A', '/path/to/app.ipa');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios install --deviceId 00001234-00005A678901234A "/path/to/app.ipa"'
      );
    });
  });

  describe('uninstallApp', () => {
    it('should uninstall app with --deviceId flag and bundle id', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('Success');

      await strategy.uninstallApp('00001234-00005A678901234A', 'com.example.app');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios uninstall --deviceId 00001234-00005A678901234A com.example.app'
      );
    });
  });

  describe('listApps', () => {
    it('should list apps with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('app1\napp2\napp3');

      const apps = await strategy.listApps('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios list apps --deviceId 00001234-00005A678901234A'
      );
      expect(apps).toEqual(['app1', 'app2', 'app3']);
    });
  });

  describe('launchApp', () => {
    it('should launch app with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.launchApp('00001234-00005A678901234A', 'com.example.app');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios launch --deviceId 00001234-00005A678901234A com.example.app'
      );
    });
  });

  describe('killApp', () => {
    it('should kill app with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.killApp('00001234-00005A678901234A', 'com.example.app');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios kill --deviceId 00001234-00005A678901234A com.example.app'
      );
    });
  });

  describe('syslog', () => {
    it('should get syslog with --deviceId and --count flags', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('log output');

      const result = await strategy.syslog('00001234-00005A678901234A', 100);

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios syslog --deviceId 00001234-00005A678901234A --count 100'
      );
      expect(result).toBe('log output');
    });
  });

  describe('forwardPorts', () => {
    it('should forward ports with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.forwardPorts('00001234-00005A678901234A', 8080, 3000);

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios forward --deviceId 00001234-00005A678901234A 8080 3000'
      );
    });
  });

  describe('getInfo', () => {
    it('should get display info', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('Width: 1170\nHeight: 2532');

      const result = await strategy.getInfo('display');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('ios info display');
      expect(result).toEqual({
        Width: '1170',
        Height: '2532'
      });
    });

    it('should get lockdown info', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('UDID: 00001234\nWiFiAddress: aa:bb:cc');

      const result = await strategy.getInfo('lockdown');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('ios info lockdown');
      expect(result).toEqual({
        UDID: '00001234',
        WiFiAddress: 'aa:bb:cc'
      });
    });
  });

  describe('batteryCheck', () => {
    it('should check battery with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('Level: 80\nState: Charging');

      const result = await strategy.batteryCheck('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios batterycheck --deviceId 00001234-00005A678901234A'
      );
      expect(result).toEqual({
        Level: '80',
        State: 'Charging'
      });
    });
  });

  describe('reboot', () => {
    it('should reboot device with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.reboot('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios reboot --deviceId 00001234-00005A678901234A'
      );
    });
  });

  describe('sysmontap', () => {
    it('should get system monitoring info', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('CPU: 25\nMemory: 2048');

      const result = await strategy.sysmontap('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios sysmontap --deviceId 00001234-00005A678901234A'
      );
      expect(result).toEqual({
        CPU: '25',
        Memory: '2048'
      });
    });
  });

  describe('getDeviceName', () => {
    it('should get device name with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('iPhone 15 Pro');

      const result = await strategy.getDeviceName('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios devicename --deviceId 00001234-00005A678901234A'
      );
      expect(result).toBe('iPhone 15 Pro');
    });
  });

  describe('getLanguage', () => {
    it('should get language with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('en-US');

      const result = await strategy.getLanguage('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios lang --deviceId 00001234-00005A678901234A'
      );
      expect(result).toBe('en-US');
    });
  });

  describe('setLanguage', () => {
    it('should set language with locale and lang', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.setLanguage('00001234-00005A678901234A', 'zh-CN', 'zh');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios lang --deviceId 00001234-00005A678901234A --setlocale=zh-CN --setlang=zh'
      );
    });

    it('should set language with only locale', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.setLanguage('00001234-00005A678901234A', 'zh-CN');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios lang --deviceId 00001234-00005A678901234A --setlocale=zh-CN'
      );
    });
  });

  describe('setLocation', () => {
    it('should set location with lat and lon', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.setLocation('00001234-00005A678901234A', 37.7749, -122.4194);

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios setlocation --deviceId 00001234-00005A678901234A --lat=37.7749 --lon=-122.4194'
      );
    });
  });

  describe('resetLocation', () => {
    it('should reset location with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.resetLocation('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios resetlocation --deviceId 00001234-00005A678901234A'
      );
    });
  });

  describe('accessibility', () => {
    it('should get accessibility info', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('FontSize: 14');

      const result = await strategy.accessibility('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios ax --deviceId 00001234-00005A678901234A'
      );
      expect(result).toBe('FontSize: 14');
    });

    it('should set font size', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.accessibility('00001234-00005A678901234A', 20);

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios ax --deviceId 00001234-00005A678901234A --font=20'
      );
    });
  });

  describe('diagnostics', () => {
    it('should get diagnostics with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('info');

      const result = await strategy.diagnostics('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios diagnostics list --deviceId 00001234-00005A678901234A'
      );
      expect(result).toBe('info');
    });
  });

  describe('diskSpace', () => {
    it('should get disk space info', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('Total: 256GB\nFree: 128GB');

      const result = await strategy.diskSpace('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios diskspace --deviceId 00001234-00005A678901234A'
      );
      expect(result).toEqual({
        Total: '256GB',
        Free: '128GB'
      });
    });
  });

  describe('mobilegestalt', () => {
    it('should get mobilegestalt keys', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('DeviceColor: 1');

      const result = await strategy.mobilegestalt('00001234-00005A678901234A', ['DeviceColor']);

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios mobilegestalt --deviceId 00001234-00005A678901234A DeviceColor'
      );
      expect(result).toEqual({
        DeviceColor: '1'
      });
    });
  });

  describe('lockdown', () => {
    it('should get lockdown value', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('value');

      const result = await strategy.lockdown('00001234-00005A678901234A', 'key');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios lockdown get --deviceId 00001234-00005A678901234A key'
      );
      expect(result).toBe('value');
    });

    it('should get lockdown value with domain', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('value');

      const result = await strategy.lockdown('00001234-00005A678901234A', 'key', 'com.apple');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios lockdown get --deviceId 00001234-00005A678901234A key --domain=com.apple'
      );
      expect(result).toBe('value');
    });
  });

  describe('pcap', () => {
    it('should capture packets', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('pcap data');

      const result = await strategy.pcap('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios pcap --deviceId 00001234-00005A678901234A'
      );
      expect(result).toBe('pcap data');
    });

    it('should capture packets with pid filter', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('pcap data');

      const result = await strategy.pcap('00001234-00005A678901234A', 1234);

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios pcap --deviceId 00001234-00005A678901234A --pid=1234'
      );
      expect(result).toBe('pcap data');
    });
  });

  describe('getDate', () => {
    it('should get device date with --deviceId flag', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('2024-01-01 12:00:00');

      const result = await strategy.getDate('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios date --deviceId 00001234-00005A678901234A'
      );
      expect(result).toBe('2024-01-01 12:00:00');
    });
  });

  describe('readPair', () => {
    it('should read pair info without device id', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('pair info');

      const result = await strategy.readPair();

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('ios readpair');
      expect(result).toBe('pair info');
    });
  });

  describe('runWda', () => {
    it('should run WebDriverAgent', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('WDA started');

      const result = await strategy.runWda('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios wda --deviceId 00001234-00005A678901234A'
      );
      expect(result).toBe('WDA started');
    });

    it('should run WDA with custom bundle ids', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('WDA started');

      const result = await strategy.runWda('00001234-00005A678901234A', 'com.app', 'com.test');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios wda --deviceId 00001234-00005A678901234A --bundleid=com.app --testrunnerbundleid=com.test'
      );
      expect(result).toBe('WDA started');
    });
  });

  describe('dproxy', () => {
    it('should run dproxy', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('proxy started');

      const result = await strategy.dproxy('00001234-00005A678901234A');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios dproxy --deviceId 00001234-00005A678901234A'
      );
      expect(result).toBe('proxy started');
    });

    it('should run dproxy with mode and interface', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('proxy started');

      const result = await strategy.dproxy('00001234-00005A678901234A', 'usb', 'en0');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'ios dproxy --deviceId 00001234-00005A678901234A --mode=usb --iface=en0'
      );
      expect(result).toBe('proxy started');
    });
  });
});