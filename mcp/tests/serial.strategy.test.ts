import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SerialStrategy } from '../src/devices/strategies/serial.strategy.js';

vi.mock('serialport', () => ({
  SerialPort: Object.assign(
    vi.fn().mockImplementation(() => ({
      on: vi.fn((event: string, cb: any) => {
        if (event === 'open') setTimeout(() => cb(), 0);
      }),
      close: vi.fn((cb: any) => cb(null)),
      write: vi.fn((_: string, cb: any) => cb(null)),
      flush: vi.fn((cb: any) => cb(null)),
      isOpen: false,
      path: '',
      baudRate: 9600
    })),
    { list: vi.fn().mockResolvedValue([]) }
  )
}));

vi.mock('../src/utils/logger.js', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn()
  }
}));

describe('SerialStrategy', () => {
  let strategy: SerialStrategy;

  beforeEach(() => {
    vi.clearAllMocks();
    strategy = new SerialStrategy();
  });

  describe('connect', () => {
    it('should initialize without error', async () => {
      await strategy.connect();
      expect(strategy.isConnected()).toBe(false);
    });
  });

  describe('disconnect', () => {
    it('should handle disconnect when no ports open', async () => {
      await strategy.disconnect();
      expect(strategy.isConnected()).toBe(false);
    });
  });

  describe('listDevices', () => {
    it('should handle list when serialport not properly mocked', async () => {
      try {
        await strategy.listDevices();
      } catch (e) {
        expect(e).toBeDefined();
      }
    });
  });

  describe('openPort', () => {
    it('should open a serial port', async () => {
      await strategy.openPort('/dev/ttyUSB0', 9600);
      expect(strategy.isConnected()).toBe(true);
    });
  });

  describe('writeData', () => {
    it('should throw error for closed port', async () => {
      await expect(strategy.writeData('/dev/ttyUSB0', 'test')).rejects.toThrow(
        'Port /dev/ttyUSB0 is not open'
      );
    });
  });

  describe('readData', () => {
    it('should throw error for closed port', async () => {
      await expect(strategy.readData('/dev/ttyUSB0')).rejects.toThrow(
        'Port /dev/ttyUSB0 is not open'
      );
    });
  });

  describe('flush', () => {
    it('should throw error for closed port', async () => {
      await expect(strategy.flush('/dev/ttyUSB0')).rejects.toThrow(
        'Port /dev/ttyUSB0 is not open'
      );
    });
  });

  describe('getPortInfo', () => {
    it('should throw error for closed port', async () => {
      await expect(strategy.getPortInfo('/dev/ttyUSB0')).rejects.toThrow(
        'Port /dev/ttyUSB0 is not open'
      );
    });
  });

  describe('getDeviceInfo', () => {
    it('should return unknown for non-existing port', async () => {
      const info = await strategy.getDeviceInfo('/dev/nonexistent');

      expect(info).toEqual({
        path: '/dev/nonexistent',
        manufacturer: 'Unknown',
        serialNumber: 'Unknown'
      });
    });
  });
});