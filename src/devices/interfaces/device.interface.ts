export type DeviceType = 'adb' | 'ios' | 'serial';

export interface DeviceInfo {
  id: string;
  type: DeviceType;
  status: 'online' | 'offline' | 'unauthorized';
  model?: string;
  manufacturer?: string;
  [key: string]: unknown;
}

export interface DeviceDetails extends DeviceInfo {
  properties: Record<string, string>;
  osVersion?: string;
  serialNumber?: string;
}

export interface SerialPortInfo {
  path: string;
  manufacturer?: string;
  serialNumber?: string;
  pnpId?: string;
  locationId?: string;
  [key: string]: unknown;
}

export interface DeviceStrategy {
  readonly deviceType: DeviceType;

  connect(): Promise<void>;
  disconnect(): Promise<void>;
  isConnected(): boolean;

  listDevices(): Promise<DeviceInfo[]>;
  getDeviceInfo(deviceId: string): Promise<Record<string, unknown>>;

  pushFile?(deviceId: string, local: string, remote: string): Promise<void>;
  pullFile?(deviceId: string, remote: string, local: string): Promise<void>;

  installApp?(deviceId: string, path: string): Promise<void>;
  uninstallApp?(deviceId: string, bundleId: string): Promise<void>;
  listApps?(deviceId: string): Promise<string[]>;

  screenshot?(deviceId: string): Promise<string>;
  tap?(deviceId: string, x: number, y: number): Promise<void>;
  swipe?(deviceId: string, x1: number, y1: number, x2: number, y2: number): Promise<void>;
  textInput?(deviceId: string, text: string): Promise<void>;

  shell?(deviceId: string, command: string): Promise<string>;

  screenrecord?(deviceId: string, durationSecs: number): Promise<string>;
  clearApp?(deviceId: string, packageName: string): Promise<void>;
  startApp?(deviceId: string, packageName: string, activity?: string): Promise<void>;
  stopApp?(deviceId: string, packageName: string): Promise<void>;
  logcat?(deviceId: string, filter?: string, count?: number): Promise<string>;
  getPropValue?(deviceId: string, property: string): Promise<string>;
  setProp?(deviceId: string, property: string, value: string): Promise<void>;

  pair?(deviceId: string): Promise<void>;
  unpair?(deviceId: string): Promise<void>;
  connectDevice?(deviceId: string): Promise<void>;
  disconnectDevice?(deviceId: string): Promise<void>;
  launchApp?(deviceId: string, bundleId: string): Promise<void>;
  killApp?(deviceId: string, bundleId: string): Promise<void>;
  syslog?(deviceId: string, count?: number): Promise<string>;
  forward?(deviceId: string, localPort: number, remotePort: number): Promise<void>;

  openPort?(path: string, baudRate?: number): Promise<void>;
  closePort?(path: string): Promise<void>;
  writeData?(path: string, data: string, encoding?: string): Promise<void>;
  readData?(path: string, count?: number, timeout?: number): Promise<string>;
  flush?(path: string): Promise<void>;
  getPortInfo?(path: string): Promise<Record<string, unknown>>;
}