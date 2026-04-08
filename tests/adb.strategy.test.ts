import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AdbStrategy } from '../src/devices/strategies/adb.strategy.js';

// Mock fs/promises
vi.mock('fs/promises', () => ({
  readFile: vi.fn().mockResolvedValue(Buffer.from('fake-image-data')),
  unlink: vi.fn().mockResolvedValue(undefined)
}));

// Mock the command runner
vi.mock('../src/utils/command-runner.js', () => ({
  CommandRunner: {
    runOrThrow: vi.fn()
  }
}));

// Mock logger
vi.mock('../src/utils/logger.js', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn()
  }
}));

import { CommandRunner } from '../src/utils/command-runner.js';

describe('AdbStrategy', () => {
  let strategy: AdbStrategy;

  beforeEach(() => {
    strategy = new AdbStrategy();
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
    it('should parse adb devices -l output correctly', async () => {
      const mockOutput = `List of devices attached
12345678        device model:Pixel_7 device:Pixel
abcdefgh        offline model:Pixel_6 device:Pixel`;
      
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue(mockOutput);

      const devices = await strategy.listDevices();

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb devices -l');
      expect(devices).toHaveLength(2);
      expect(devices[0]).toEqual({
        id: '12345678',
        type: 'adb',
        status: 'device',
        model: 'Pixel_7',
        manufacturer: 'Pixel'
      });
      expect(devices[1]).toEqual({
        id: 'abcdefgh',
        type: 'adb',
        status: 'offline',
        model: 'Pixel_6',
        manufacturer: 'Pixel'
      });
    });

    it('should handle empty output', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('List of devices attached');

      const devices = await strategy.listDevices();
      expect(devices).toHaveLength(0);
    });
  });

  describe('getDeviceInfo', () => {
    it('should get device info via getprop', async () => {
      vi.mocked(CommandRunner.runOrThrow)
        .mockResolvedValueOnce('Pixel 7')
        .mockResolvedValueOnce('Google')
        .mockResolvedValueOnce('14')
        .mockResolvedValueOnce('12345678');

      const info = await strategy.getDeviceInfo('12345678');

      expect(info).toEqual({
        id: '12345678',
        type: 'adb',
        status: 'online',
        model: 'Pixel 7',
        manufacturer: 'Google',
        osVersion: '14',
        serialNumber: '12345678',
        properties: {
          model: 'Pixel 7',
          manufacturer: 'Google',
          osVersion: '14',
          serial: '12345678'
        }
      });
    });

    it('should return unknown for failed getprop', async () => {
      vi.mocked(CommandRunner.runOrThrow)
        .mockRejectedValueOnce(new Error('error'))
        .mockRejectedValueOnce(new Error('error'))
        .mockRejectedValueOnce(new Error('error'))
        .mockRejectedValueOnce(new Error('error'));

      const info = await strategy.getDeviceInfo('12345678');

      expect(info.model).toBe('unknown');
      expect(info.manufacturer).toBe('unknown');
      expect(info.osVersion).toBe('unknown');
      expect(info.serialNumber).toBe('unknown');
    });
  });

  describe('shell', () => {
    it('should execute shell command', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('output');

      const result = await strategy.shell('12345678', 'ls -la');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'adb -s 12345678 shell "ls -la"'
      );
      expect(result).toBe('output');
    });
  });

  describe('screenshot', () => {
    it('should capture screenshot and return base64', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');
      const { readFile } = await import('fs/promises');
      vi.mocked(readFile).mockResolvedValue(Buffer.from('image'));

      const result = await strategy.screenshot('12345678');

      expect(CommandRunner.runOrThrow).toHaveBeenCalled();
      expect(result).toBe('aW1hZ2U='); // base64 of 'image'
    });

    it('should cleanup temp file after screenshot', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');
      const { readFile, unlink } = await import('fs/promises');
      vi.mocked(readFile).mockResolvedValue(Buffer.from('image'));

      await strategy.screenshot('12345678');

      expect(unlink).toHaveBeenCalled();
    });
  });

  describe('installApp', () => {
    it('should install with -r flag for reinstall', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('Success');

      await strategy.installApp('12345678', '/path/to/app.apk');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'adb -s 12345678 install -r "/path/to/app.apk"'
      );
    });
  });

  describe('uninstallApp', () => {
    it('should uninstall with package name', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('Success');

      await strategy.uninstallApp('12345678', 'com.example.app');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'adb -s 12345678 uninstall com.example.app'
      );
    });
  });

  describe('pushFile', () => {
    it('should push file to device', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.pushFile('12345678', '/local/file', '/remote/file');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'adb -s 12345678 push "/local/file" "/remote/file"'
      );
    });
  });

  describe('pullFile', () => {
    it('should pull file from device', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.pullFile('12345678', '/remote/file', '/local/file');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'adb -s 12345678 pull "/remote/file" "/local/file"'
      );
    });
  });

  describe('getPropValue', () => {
    it('should get specific property value', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('value');

      const result = await strategy.getPropValue('12345678', 'ro.build.version.sdk');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'adb -s 12345678 shell getprop ro.build.version.sdk'
      );
      expect(result).toBe('value');
    });
  });

  describe('setProp', () => {
    it('should set property value', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.setProp('12345678', 'debug.prop', 'value');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'adb -s 12345678 shell setprop debug.prop "value"'
      );
    });
  });

  describe('connectDevice', () => {
    it('should connect to device via TCP/IP', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.connectDevice('192.168.1.100', 5555);

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'adb connect 192.168.1.100:5555'
      );
    });
  });

  describe('disconnectHost', () => {
    it('should disconnect specific host', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.disconnectHost('192.168.1.100');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith(
        'adb disconnect 192.168.1.100'
      );
    });

    it('should disconnect all if no host specified', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.disconnectHost();

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb disconnect');
    });
  });

  describe('reboot', () => {
    it('should reboot device', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.reboot();

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb reboot');
    });

    it('should reboot to specific mode', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.reboot('bootloader');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb reboot bootloader');
    });
  });

  describe('forward', () => {
    it('should add forward', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.forwardAdd('tcp:5037', 'tcp:5555');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb forward  tcp:5037 tcp:5555');
    });

    it('should list forwards', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('12345678 tcp:5037 tcp:5555');

      const result = await strategy.forwardList();

      expect(result).toEqual(['12345678 tcp:5037 tcp:5555']);
    });

    it('should remove forward', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.forwardRemove('tcp:5037');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb forward --remove tcp:5037');
    });
  });

  describe('reverse', () => {
    it('should add reverse', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.reverseAdd('localabstract:foo', 'tcp:8080');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb reverse  localabstract:foo tcp:8080');
    });

    it('should list reverses', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('localabstract:foo tcp:8080');

      const result = await strategy.reverseList();

      expect(result).toEqual(['localabstract:foo tcp:8080']);
    });

    it('should remove reverse', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.reverseRemove('localabstract:foo');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb reverse --remove localabstract:foo');
    });
  });

  describe('pairHost', () => {
    it('should pair with pairing code', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.pairHost('192.168.1.100', 5555, '123456');

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb pair 192.168.1.100:5555 123456');
    });

    it('should pair without pairing code', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.pairHost('192.168.1.100', 5555);

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb pair 192.168.1.100:5555');
    });
  });

  describe('root/unroot', () => {
    it('should get root', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.root();

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb root');
    });

    it('should unroot', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.unroot();

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb unroot');
    });
  });

  describe('server commands', () => {
    it('should start server', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.startServer();

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb start-server');
    });

    it('should kill server', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.killServer();

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb kill-server');
    });

    it('should get serial number', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('12345678');

      const result = await strategy.getSerialno();

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb get-serialno');
      expect(result).toBe('12345678');
    });

    it('should get state', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('device');

      const result = await strategy.getState();

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb get-state');
      expect(result).toBe('device');
    });

    it('should tcpip', async () => {
      vi.mocked(CommandRunner.runOrThrow).mockResolvedValue('');

      await strategy.tcpip(5555);

      expect(CommandRunner.runOrThrow).toHaveBeenCalledWith('adb tcpip 5555');
    });
  });
});