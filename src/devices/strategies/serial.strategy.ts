import type { DeviceStrategy, DeviceInfo, SerialPortInfo } from '../interfaces/device.interface.js';
import { SerialPort } from 'serialport';
import { logger } from '../../utils/logger.js';

interface SerialConnection {
  port: SerialPort;
  path: string;
}

export class SerialStrategy implements DeviceStrategy {
  readonly deviceType = 'serial' as const;

  private connections: Map<string, SerialConnection> = new Map();

  async connect(): Promise<void> {
    logger.info('Serial port manager initialized');
  }

  async disconnect(): Promise<void> {
    for (const [path, conn] of this.connections) {
      await this.closePort(path);
    }
    logger.info('All serial connections closed');
  }

  isConnected(): boolean {
    return this.connections.size > 0;
  }

  async listDevices(): Promise<DeviceInfo[]> {
    const ports = await SerialPort.list();
    return ports.map(port => ({
      id: port.path,
      type: 'serial' as const,
      status: 'online' as const,
      model: port.manufacturer || 'Unknown',
      manufacturer: port.manufacturer || 'Unknown'
    }));
  }

  async getDeviceInfo(deviceId: string): Promise<SerialPortInfo> {
    const ports = await SerialPort.list();
    const port = ports.find(p => p.path === deviceId);
    
    if (!port) {
      return {
        path: deviceId,
        manufacturer: 'Unknown',
        serialNumber: 'Unknown'
      };
    }

    return {
      path: port.path,
      manufacturer: port.manufacturer,
      serialNumber: port.serialNumber,
      pnpId: port.pnpId,
      locationId: port.locationId
    };
  }

  async openPort(path: string, baudRate = 9600): Promise<void> {
    return new Promise((resolve, reject) => {
      const port = new SerialPort({ path, baudRate });

      port.on('open', () => {
        this.connections.set(path, { port, path });
        logger.info(`Serial port ${path} opened at ${baudRate} baud`);
        resolve();
      });

      port.on('error', (err) => {
        logger.error(`Serial port error: ${err.message}`);
        reject(err);
      });
    });
  }

  async closePort(path: string): Promise<void> {
    const conn = this.connections.get(path);
    if (conn) {
      return new Promise((resolve, reject) => {
        conn.port.close((err) => {
          if (err) {
            reject(err);
          } else {
            this.connections.delete(path);
            logger.info(`Serial port ${path} closed`);
            resolve();
          }
        });
      });
    }
  }

  async writeData(path: string, data: string, encoding: BufferEncoding = 'utf8'): Promise<void> {
    const conn = this.connections.get(path);
    if (!conn) {
      throw new Error(`Port ${path} is not open`);
    }

    return new Promise((resolve, reject) => {
      conn.port.write(data, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  async readData(path: string, count?: number, timeout = 1000): Promise<string> {
    const conn = this.connections.get(path);
    if (!conn) {
      throw new Error(`Port ${path} is not open`);
    }

    return new Promise((resolve, reject) => {
      let data = '';
      let timer: NodeJS.Timeout;

      const cleanup = () => {
        conn.port.removeListener('data', onData);
        clearTimeout(timer);
      };

      const onData = (chunk: Buffer) => {
        data += chunk.toString();
        if (count && data.length >= count) {
          cleanup();
          resolve(data);
        }
      };

      timer = setTimeout(() => {
        cleanup();
        resolve(data);
      }, timeout);

      conn.port.on('data', onData);
      conn.port.on('error', (err) => {
        cleanup();
        reject(err);
      });
    });
  }

  async flush(path: string): Promise<void> {
    const conn = this.connections.get(path);
    if (!conn) {
      throw new Error(`Port ${path} is not open`);
    }

    return new Promise((resolve, reject) => {
      conn.port.flush((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  async getPortInfo(path: string): Promise<Record<string, unknown>> {
    const conn = this.connections.get(path);
    if (!conn) {
      throw new Error(`Port ${path} is not open`);
    }

    const port = conn.port;
    return {
      path: port.path,
      baudRate: port.baudRate,
      open: port.isOpen
    };
  }
}