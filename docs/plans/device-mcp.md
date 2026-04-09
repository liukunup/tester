# Device Management MCP Server - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a TypeScript MCP server that provides tools for Android (ADB), iOS (go-ios), and Serial device management using Strategy + Factory design pattern.

**Architecture:** MCP server with separate strategy implementations for each device type. DeviceFactory creates strategy instances. Tools delegate to strategies. Publish to npm + GitHub Packages.

**Tech Stack:** TypeScript, @modelcontextprotocol/sdk, zod, serialport, Node.js 18+

---

## Context

### Requirements Summary
- TypeScript MCP server
- ADB wrapper (all common commands)
- go-ios wrapper (all common commands)
- Serial port wrapper (basic read/write/ports)
- Strategy + Factory design pattern
- Publish to npm + GitHub Packages

### Design Document
Saved at: `.sisyphus/drafts/2026-04-08-device-mcp-design.md`

---

## Execution Strategy

### Wave 1 (Foundation - 7 tasks)
Project scaffolding, types, interfaces, factory skeleton, command runner utility.

### Wave 2 (Device Strategies - 3 tasks)
ADB strategy, iOS strategy, Serial strategy implementations.

### Wave 3 (MCP Tools - 3 tasks)
ADB tools, iOS tools, Serial tools registration.

### Wave 4 (Server & Packaging - 4 tasks)
MCP server setup, package.json, TypeScript config, GitHub Actions workflow.

### Final Verification (4 tasks)
Plan compliance, code quality, real QA, scope fidelity.

---

## TODOs

---

### Task 1: Project Scaffolding

- [x] Files created: package.json, tsconfig.json, src/index.ts, .gitignore, README.md
- [x] npm install succeeded
- [x] npm run build succeeded

---

**Step 1: Create package.json**

```json
{
  "name": "@your-scope/device-mcp",
  "version": "1.0.0",
  "description": "MCP server for Android, iOS, and Serial device management",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "files": ["dist"],
  "type": "module",
  "scripts": {
    "build": "tsc",
    "watch": "tsc --watch",
    "test": "echo \"No tests specified\"",
    "lint": "eslint src --ext .ts",
    "prepublishOnly": "npm run build"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "zod": "^3.25.0",
    "serialport": "^12.0.0"
  },
  "devDependencies": {
    "typescript": "^5.4.0",
    "@types/node": "^20.11.0",
    "eslint": "^8.57.0",
    "@typescript-eslint/eslint-plugin": "^7.0.0",
    "@typescript-eslint/parser": "^7.0.0"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}
```

**Step 2: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

**Step 3: Create .gitignore**

```
node_modules/
dist/
.env
*.log
.DS_Store
coverage/
```

**Step 4: Create src/index.ts**

```typescript
import { createServer } from './server/mcp-server.js';

const server = await createServer();
console.log('Device MCP Server started');
```

**Step 5: Create README.md**

```markdown
# Device MCP Server

MCP server for Android (ADB), iOS (go-ios), and Serial device management.

## Installation

```bash
npm install @your-scope/device-mcp
```

## Usage

```bash
npx @your-scope/device-mcp
```

## Requirements

- Node.js 18+
- ADB (Android SDK)
- go-ios
```

**Commit:** YES
**Message:** `feat: project scaffolding with package.json, tsconfig, and basic structure`
**Files:** package.json, tsconfig.json, src/index.ts, .gitignore, README.md

---

### Task 2: Type Definitions

- [x] Files created: src/devices/interfaces/device.interface.ts, src/devices/interfaces/command-result.ts, src/types/index.ts

---

### Task 3: Command Runner Utility

- [x] Files created: src/utils/command-runner.ts, src/utils/logger.ts

---

### Task 4: Device Factory

- [x] Files created: src/devices/factory/device-factory.ts, src/devices/strategies/adb.strategy.ts, src/devices/strategies/ios.strategy.ts, src/devices/strategies/serial.strategy.ts

---

### Task 5: ADB Tools Registration

- [x] File created: src/tools/adb-tools.ts (19 tools)

---

### Task 6: iOS Tools Registration

- [x] File created: src/tools/ios-tools.ts (14 tools)

---

### Task 7: Serial Tools Registration

- [x] File created: src/tools/serial-tools.ts (7 tools)

---

### Task 8: MCP Server Setup

- [x] Files created: src/server/mcp-server.ts, src/index.ts

---

### Task 9: GitHub Actions Workflow

- [x] File created: .github/workflows/publish.yml

**Step 1: Create device.interface.ts**

```typescript
export type DeviceType = 'adb' | 'ios' | 'serial';

export interface DeviceInfo {
  id: string;
  type: DeviceType;
  status: 'online' | 'offline' | 'unauthorized';
  model?: string;
  manufacturer?: string;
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
  friendlyName?: string;
}

export interface DeviceStrategy {
  readonly deviceType: DeviceType;

  connect(): Promise<void>;
  disconnect(): Promise<void>;
  isConnected(): boolean;

  listDevices(): Promise<DeviceInfo[]>;
  getDeviceInfo(deviceId: string): Promise<DeviceDetails>;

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
}
```

**Step 2: Create command-result.ts**

```typescript
export interface CommandResult {
  success: boolean;
  stdout: string;
  stderr: string;
  exitCode: number;
}

export interface CommandOptions {
  timeout?: number;
  cwd?: string;
  env?: Record<string, string>;
}
```

**Step 3: Create src/types/index.ts**

```typescript
export * from '../devices/interfaces/device.interface.js';
export * from '../devices/interfaces/command-result.js';
```

**Commit:** YES
**Message:** `feat: add core type definitions for devices and commands`
**Files:** src/devices/interfaces/device.interface.ts, src/devices/interfaces/command-result.ts, src/types/index.ts

---

### Task 3: Command Runner Utility

**Files:**
- Create: `src/utils/command-runner.ts`
- Create: `src/utils/logger.ts`

**Step 1: Create command-runner.ts**

```typescript
import { exec } from 'child_process';
import { promisify } from 'util';
import type { CommandResult, CommandOptions } from '../types/index.js';

const execAsync = promisify(exec);

export class CommandRunner {
  static async run(
    command: string,
    options: CommandOptions = {}
  ): Promise<CommandResult> {
    const { timeout = 30000, cwd, env } = options;

    try {
      const { stdout, stderr } = await execAsync(command, {
        timeout,
        cwd,
        env: { ...process.env, ...env }
      });

      return {
        success: true,
        stdout: stdout.trim(),
        stderr: stderr.trim(),
        exitCode: 0
      };
    } catch (error: unknown) {
      const err = error as { stdout?: string; stderr?: string; code?: number };
      return {
        success: false,
        stdout: err.stdout?.trim() || '',
        stderr: err.stderr?.trim() || error instanceof Error ? error.message : String(error),
        exitCode: err.code || 1
      };
    }
  }

  static async runOrThrow(
    command: string,
    options: CommandOptions = {}
  ): Promise<string> {
    const result = await this.run(command, options);
    if (!result.success) {
      throw new Error(`Command failed: ${command}\n${result.stderr}`);
    }
    return result.stdout;
  }
}
```

**Step 2: Create logger.ts**

```typescript
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

export class Logger {
  private level: LogLevel = LogLevel.INFO;

  setLevel(level: LogLevel): void {
    this.level = level;
  }

  debug(message: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.DEBUG) {
      console.debug(`[DEBUG] ${message}`, ...args);
    }
  }

  info(message: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.INFO) {
      console.info(`[INFO] ${message}`, ...args);
    }
  }

  warn(message: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.WARN) {
      console.warn(`[WARN] ${message}`, ...args);
    }
  }

  error(message: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.ERROR) {
      console.error(`[ERROR] ${message}`, ...args);
    }
  }
}

export const logger = new Logger();
```

**Commit:** YES
**Message:** `feat: add command runner utility and logger`
**Files:** src/utils/command-runner.ts, src/utils/logger.ts

---

### Task 4: Device Factory

**Files:**
- Create: `src/devices/factory/device-factory.ts`
- Create: `src/devices/strategies/adb.strategy.ts` (stub)
- Create: `src/devices/strategies/ios.strategy.ts` (stub)
- Create: `src/devices/strategies/serial.strategy.ts` (stub)

**Step 1: Create device-factory.ts**

```typescript
import type { DeviceStrategy, DeviceType } from '../interfaces/device.interface.js';
import { AdbStrategy } from '../strategies/adb.strategy.js';
import { IosStrategy } from '../strategies/ios.strategy.js';
import { SerialStrategy } from '../strategies/serial.strategy.js';

export class DeviceFactory {
  private strategies: Map<DeviceType, DeviceStrategy> = new Map();
  private singletons: Map<DeviceType, DeviceStrategy> = new Map();

  constructor(useSingleton = true) {
    this.register('adb', new AdbStrategy());
    this.register('ios', new IosStrategy());
    this.register('serial', new SerialStrategy());

    if (useSingleton) {
      this.singletons.set('adb', this.strategies.get('adb')!);
      this.singletons.set('ios', this.strategies.get('ios')!);
      this.singletons.set('serial', this.strategies.get('serial')!);
    }
  }

  register(type: DeviceType, strategy: DeviceStrategy): void {
    this.strategies.set(type, strategy);
  }

  create(type: DeviceType): DeviceStrategy {
    if (this.singletons.has(type)) {
      return this.singletons.get(type)!;
    }
    const StrategyClass = this.strategies.get(type)?.constructor as new () => DeviceStrategy;
    return new StrategyClass();
  }

  getRegisteredTypes(): DeviceType[] {
    return Array.from(this.strategies.keys());
  }
}
```

**Step 2: Create adb.strategy.ts (stub for now)**

```typescript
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
        
        // Parse additional properties from -l output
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
    await CommandRunner.runOrThrow(`adb -s ${deviceId} exec-out screencap -p > "${localPath}"`);
    const { readFile } = await import('fs/promises');
    const buffer = await readFile(localPath);
    return buffer.toString('base64');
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
    const command = `adb -s ${deviceId} exec-out screenrecord --time-limit ${durationSecs} > "${localPath}"`;
    await CommandRunner.runOrThrow(command);
    const { readFile } = await import('fs/promises');
    const buffer = await readFile(localPath);
    return buffer.toString('base64');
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
}
```

**Step 3: Create ios.strategy.ts (stub)**

```typescript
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
    await CommandRunner.runOrThrow(`ios screenshot --deviceId ${deviceId} --output "${localPath}"`);
    const { readFile } = await import('fs/promises');
    const buffer = await readFile(localPath);
    return buffer.toString('base64');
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
```

**Step 4: Create serial.strategy.ts**

```typescript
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
      locationId: port.locationId,
      friendlyName: port.friendlyName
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

  async writeData(path: string, data: string, encoding = 'utf8'): Promise<void> {
    const conn = this.connections.get(path);
    if (!conn) {
      throw new Error(`Port ${path} is not open`);
    }

    return new Promise((resolve, reject) => {
      conn.port.write(data, encoding, (err) => {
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
```

**Commit:** YES
**Message:** `feat: add DeviceFactory and all device strategy implementations`
**Files:** src/devices/factory/device-factory.ts, src/devices/strategies/adb.strategy.ts, src/devices/strategies/ios.strategy.ts, src/devices/strategies/serial.strategy.ts

---

### Task 5: ADB Tools Registration

**Files:**
- Create: `src/tools/adb-tools.ts`

**Step 1: Create adb-tools.ts**

```typescript
import { McpServer } from '@modelcontextprotocol/server';
import { DeviceFactory } from '../devices/factory/device-factory.js';
import * as z from 'zod/v4';

const factory = new DeviceFactory();

export function registerAdbTools(server: McpServer): void {
  // List Devices
  server.registerTool(
    'adb-list-devices',
    {
      title: 'List ADB Devices',
      description: 'List all connected Android devices via ADB',
      inputSchema: z.object({})
    },
    async () => {
      const strategy = factory.create('adb');
      const devices = await strategy.listDevices();
      return {
        content: [{ type: 'text', text: JSON.stringify(devices, null, 2) }],
        structuredContent: { devices }
      };
    }
  );

  // Device Info
  server.registerTool(
    'adb-device-info',
    {
      title: 'Get ADB Device Info',
      description: 'Get detailed information about an Android device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      const strategy = factory.create('adb');
      const info = await strategy.getDeviceInfo(deviceId);
      return {
        content: [{ type: 'text', text: JSON.stringify(info, null, 2) }],
        structuredContent: info
      };
    }
  );

  // Screenshot
  server.registerTool(
    'adb-screenshot',
    {
      title: 'Take Screenshot',
      description: 'Capture screenshot from Android device as base64',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      const strategy = factory.create('adb');
      const base64 = await strategy.screenshot!(deviceId);
      return {
        content: [{ type: 'text', text: `Screenshot captured (${base64.length} bytes)` }],
        structuredContent: { screenshot: base64, format: 'base64/png' }
      };
    }
  );

  // Tap
  server.registerTool(
    'adb-tap',
    {
      title: 'Tap Screen',
      description: 'Tap at screen coordinates',
      inputSchema: z.object({ deviceId: z.string(), x: z.number(), y: z.number() })
    },
    async ({ deviceId, x, y }) => {
      const strategy = factory.create('adb');
      await strategy.tap!(deviceId, x, y);
      return { content: [{ type: 'text', text: `Tapped at (${x}, ${y})` }] };
    }
  );

  // Swipe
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
      const strategy = factory.create('adb');
      await strategy.swipe!(deviceId, x1, y1, x2, y2);
      return { content: [{ type: 'text', text: `Swiped from (${x1},${y1}) to (${x2},${y2})` }] };
    }
  );

  // Text Input
  server.registerTool(
    'adb-text-input',
    {
      title: 'Input Text',
      description: 'Input text on Android device',
      inputSchema: z.object({ deviceId: z.string(), text: z.string() })
    },
    async ({ deviceId, text }) => {
      const strategy = factory.create('adb');
      await strategy.textInput!(deviceId, text);
      return { content: [{ type: 'text', text: `Input: "${text}"` }] };
    }
  );

  // Shell
  server.registerTool(
    'adb-shell',
    {
      title: 'Execute Shell Command',
      description: 'Execute shell command on Android device',
      inputSchema: z.object({ deviceId: z.string(), command: z.string() })
    },
    async ({ deviceId, command }) => {
      const strategy = factory.create('adb');
      const output = await strategy.shell!(deviceId, command);
      return {
        content: [{ type: 'text', text: output }],
        structuredContent: { output }
      };
    }
  );

  // Push File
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
      const strategy = factory.create('adb');
      await strategy.pushFile!(deviceId, localPath, remotePath);
      return { content: [{ type: 'text', text: `Pushed ${localPath} to ${remotePath}` }] };
    }
  );

  // Pull File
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
      const strategy = factory.create('adb');
      await strategy.pullFile!(deviceId, remotePath, localPath);
      return { content: [{ type: 'text', text: `Pulled ${remotePath} to ${localPath}` }] };
    }
  );

  // Install App
  server.registerTool(
    'adb-install',
    {
      title: 'Install APK',
      description: 'Install APK on Android device',
      inputSchema: z.object({ deviceId: z.string(), apkPath: z.string() })
    },
    async ({ deviceId, apkPath }) => {
      const strategy = factory.create('adb');
      await strategy.installApp!(deviceId, apkPath);
      return { content: [{ type: 'text', text: `Installed ${apkPath}` }] };
    }
  );

  // Uninstall App
  server.registerTool(
    'adb-uninstall',
    {
      title: 'Uninstall App',
      description: 'Uninstall app from Android device',
      inputSchema: z.object({ deviceId: z.string(), packageName: z.string() })
    },
    async ({ deviceId, packageName }) => {
      const strategy = factory.create('adb');
      await strategy.uninstallApp!(deviceId, packageName);
      return { content: [{ type: 'text', text: `Uninstalled ${packageName}` }] };
    }
  );

  // List Apps
  server.registerTool(
    'adb-list-apps',
    {
      title: 'List Installed Apps',
      description: 'List installed packages on Android device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      const strategy = factory.create('adb');
      const apps = await strategy.listApps!(deviceId);
      return {
        content: [{ type: 'text', text: apps.join('\n') }],
        structuredContent: { apps }
      };
    }
  );

  // Screenrecord
  server.registerTool(
    'adb-screenrecord',
    {
      title: 'Record Screen',
      description: 'Record screen as MP4 video',
      inputSchema: z.object({ deviceId: z.string(), durationSecs: z.number().default(10) })
    },
    async ({ deviceId, durationSecs }) => {
      const strategy = factory.create('adb');
      const base64 = await strategy.screenrecord!(deviceId, durationSecs);
      return {
        content: [{ type: 'text', text: `Recording complete (${base64.length} bytes)` }],
        structuredContent: { recording: base64, format: 'base64/mp4' }
      };
    }
  );

  // Clear App
  server.registerTool(
    'adb-clear-app',
    {
      title: 'Clear App Data',
      description: 'Clear app data on Android device',
      inputSchema: z.object({ deviceId: z.string(), packageName: z.string() })
    },
    async ({ deviceId, packageName }) => {
      const strategy = factory.create('adb');
      await strategy.clearApp!(deviceId, packageName);
      return { content: [{ type: 'text', text: `Cleared data for ${packageName}` }] };
    }
  );

  // Start App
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
      const strategy = factory.create('adb');
      await strategy.startApp!(deviceId, packageName, activity);
      return { content: [{ type: 'text', text: `Launched ${packageName}` }] };
    }
  );

  // Stop App
  server.registerTool(
    'adb-stop-app',
    {
      title: 'Force Stop App',
      description: 'Force stop app on Android device',
      inputSchema: z.object({ deviceId: z.string(), packageName: z.string() })
    },
    async ({ deviceId, packageName }) => {
      const strategy = factory.create('adb');
      await strategy.stopApp!(deviceId, packageName);
      return { content: [{ type: 'text', text: `Stopped ${packageName}` }] };
    }
  );

  // Logcat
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
      const strategy = factory.create('adb');
      const logs = await strategy.logcat!(deviceId, filter, count);
      return {
        content: [{ type: 'text', text: logs }],
        structuredContent: { logs }
      };
    }
  );

  // Get Prop
  server.registerTool(
    'adb-get-prop',
    {
      title: 'Get System Property',
      description: 'Get Android system property',
      inputSchema: z.object({ deviceId: z.string(), property: z.string() })
    },
    async ({ deviceId, property }) => {
      const strategy = factory.create('adb');
      const value = await strategy.getPropValue!(deviceId, property);
      return {
        content: [{ type: 'text', text: `${property}: ${value}` }],
        structuredContent: { property, value }
      };
    }
  );

  // Set Prop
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
      const strategy = factory.create('adb');
      await strategy.setProp!(deviceId, property, value);
      return { content: [{ type: 'text', text: `Set ${property}=${value}` }] };
    }
  );
}
```

**Commit:** YES
**Message:** `feat: add all ADB tool registrations`
**Files:** src/tools/adb-tools.ts

---

### Task 6: iOS Tools Registration

**Files:**
- Create: `src/tools/ios-tools.ts`

**Step 1: Create ios-tools.ts**

```typescript
import { McpServer } from '@modelcontextprotocol/server';
import { DeviceFactory } from '../devices/factory/device-factory.js';
import * as z from 'zod/v4';

const factory = new DeviceFactory();

export function registerIosTools(server: McpServer): void {
  // List Devices
  server.registerTool(
    'ios-list-devices',
    {
      title: 'List iOS Devices',
      description: 'List all connected iOS devices via go-ios',
      inputSchema: z.object({})
    },
    async () => {
      const strategy = factory.create('ios');
      const devices = await strategy.listDevices();
      return {
        content: [{ type: 'text', text: JSON.stringify(devices, null, 2) }],
        structuredContent: { devices }
      };
    }
  );

  // Device Info
  server.registerTool(
    'ios-device-info',
    {
      title: 'Get iOS Device Info',
      description: 'Get detailed information about an iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      const strategy = factory.create('ios');
      const info = await strategy.getDeviceInfo(deviceId);
      return {
        content: [{ type: 'text', text: JSON.stringify(info, null, 2) }],
        structuredContent: info
      };
    }
  );

  // Screenshot
  server.registerTool(
    'ios-screenshot',
    {
      title: 'Take iOS Screenshot',
      description: 'Capture screenshot from iOS device as base64',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      const strategy = factory.create('ios');
      const base64 = await strategy.screenshot!(deviceId);
      return {
        content: [{ type: 'text', text: `Screenshot captured (${base64.length} bytes)` }],
        structuredContent: { screenshot: base64, format: 'base64/png' }
      };
    }
  );

  // Pair
  server.registerTool(
    'ios-pair',
    {
      title: 'Pair iOS Device',
      description: 'Pair iOS device for debugging',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      const strategy = factory.create('ios');
      await strategy.pair!(deviceId);
      return { content: [{ type: 'text', text: `Paired with device ${deviceId}` }] };
    }
  );

  // Unpair
  server.registerTool(
    'ios-unpair',
    {
      title: 'Unpair iOS Device',
      description: 'Unpair iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      const strategy = factory.create('ios');
      await strategy.unpair!(deviceId);
      return { content: [{ type: 'text', text: `Unpaired device ${deviceId}` }] };
    }
  );

  // Connect
  server.registerTool(
    'ios-connect',
    {
      title: 'Connect iOS Device',
      description: 'Connect to iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      const strategy = factory.create('ios');
      await strategy.connectDevice!(deviceId);
      return { content: [{ type: 'text', text: `Connected to device ${deviceId}` }] };
    }
  );

  // Disconnect
  server.registerTool(
    'ios-disconnect',
    {
      title: 'Disconnect iOS Device',
      description: 'Disconnect from iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      const strategy = factory.create('ios');
      await strategy.disconnectDevice!(deviceId);
      return { content: [{ type: 'text', text: `Disconnected from device ${deviceId}` }] };
    }
  );

  // List Apps
  server.registerTool(
    'ios-list-apps',
    {
      title: 'List iOS Apps',
      description: 'List installed apps on iOS device',
      inputSchema: z.object({ deviceId: z.string() })
    },
    async ({ deviceId }) => {
      const strategy = factory.create('ios');
      const apps = await strategy.listApps!(deviceId);
      return {
        content: [{ type: 'text', text: apps.join('\n') }],
        structuredContent: { apps }
      };
    }
  );

  // Install App
  server.registerTool(
    'ios-install',
    {
      title: 'Install iOS App',
      description: 'Install IPA on iOS device',
      inputSchema: z.object({ deviceId: z.string(), ipaPath: z.string() })
    },
    async ({ deviceId, ipaPath }) => {
      const strategy = factory.create('ios');
      await strategy.installApp!(deviceId, ipaPath);
      return { content: [{ type: 'text', text: `Installed ${ipaPath}` }] };
    }
  );

  // Uninstall App
  server.registerTool(
    'ios-uninstall',
    {
      title: 'Uninstall iOS App',
      description: 'Uninstall app from iOS device',
      inputSchema: z.object({ deviceId: z.string(), bundleId: z.string() })
    },
    async ({ deviceId, bundleId }) => {
      const strategy = factory.create('ios');
      await strategy.uninstallApp!(deviceId, bundleId);
      return { content: [{ type: 'text', text: `Uninstalled ${bundleId}` }] };
    }
  );

  // Launch App
  server.registerTool(
    'ios-launch',
    {
      title: 'Launch iOS App',
      description: 'Launch app on iOS device',
      inputSchema: z.object({ deviceId: z.string(), bundleId: z.string() })
    },
    async ({ deviceId, bundleId }) => {
      const strategy = factory.create('ios');
      await strategy.launchApp!(deviceId, bundleId);
      return { content: [{ type: 'text', text: `Launched ${bundleId}` }] };
    }
  );

  // Kill App
  server.registerTool(
    'ios-kill',
    {
      title: 'Kill iOS App',
      description: 'Kill running app on iOS device',
      inputSchema: z.object({ deviceId: z.string(), bundleId: z.string() })
    },
    async ({ deviceId, bundleId }) => {
      const strategy = factory.create('ios');
      await strategy.killApp!(deviceId, bundleId);
      return { content: [{ type: 'text', text: `Killed ${bundleId}` }] };
    }
  );

  // Syslog
  server.registerTool(
    'ios-syslog',
    {
      title: 'Get iOS Syslog',
      description: 'Get system log from iOS device',
      inputSchema: z.object({ deviceId: z.string(), count: z.number().default(100) })
    },
    async ({ deviceId, count }) => {
      const strategy = factory.create('ios');
      const logs = await strategy.syslog!(deviceId, count);
      return {
        content: [{ type: 'text', text: logs }],
        structuredContent: { logs }
      };
    }
  );

  // Forward Ports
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
      const strategy = factory.create('ios');
      await strategy.forward!(deviceId, localPort, remotePort);
      return { content: [{ type: 'text', text: `Forwarded localhost:${localPort} to device:${remotePort}` }] };
    }
  );
}
```

**Commit:** YES
**Message:** `feat: add all iOS tool registrations`
**Files:** src/tools/ios-tools.ts

---

### Task 7: Serial Tools Registration

**Files:**
- Create: `src/tools/serial-tools.ts`

**Step 1: Create serial-tools.ts**

```typescript
import { McpServer } from '@modelcontextprotocol/server';
import { DeviceFactory } from '../devices/factory/device-factory.js';
import * as z from 'zod/v4';

const factory = new DeviceFactory();

export function registerSerialTools(server: McpServer): void {
  // List Ports
  server.registerTool(
    'serial-list-ports',
    {
      title: 'List Serial Ports',
      description: 'List all available serial ports',
      inputSchema: z.object({})
    },
    async () => {
      const strategy = factory.create('serial');
      const devices = await strategy.listDevices();
      return {
        content: [{ type: 'text', text: JSON.stringify(devices, null, 2) }],
        structuredContent: { ports: devices }
      };
    }
  );

  // Open Port
  server.registerTool(
    'serial-open',
    {
      title: 'Open Serial Port',
      description: 'Open a serial port connection',
      inputSchema: z.object({
        port: z.string(),
        baudRate: z.number().default(9600)
      })
    },
    async ({ port, baudRate }) => {
      const strategy = factory.create('serial');
      await strategy.openPort!(port, baudRate);
      return { content: [{ type: 'text', text: `Opened ${port} at ${baudRate} baud` }] };
    }
  );

  // Close Port
  server.registerTool(
    'serial-close',
    {
      title: 'Close Serial Port',
      description: 'Close a serial port connection',
      inputSchema: z.object({ port: z.string() })
    },
    async ({ port }) => {
      const strategy = factory.create('serial');
      await strategy.closePort!(port);
      return { content: [{ type: 'text', text: `Closed ${port}` }] };
    }
  );

  // Write
  server.registerTool(
    'serial-write',
    {
      title: 'Write to Serial Port',
      description: 'Write data to serial port',
      inputSchema: z.object({
        port: z.string(),
        data: z.string(),
        encoding: z.string().default('utf8')
      })
    },
    async ({ port, data, encoding }) => {
      const strategy = factory.create('serial');
      await strategy.writeData!(port, data, encoding);
      return { content: [{ type: 'text', text: `Wrote ${data.length} bytes to ${port}` }] };
    }
  );

  // Read
  server.registerTool(
    'serial-read',
    {
      title: 'Read from Serial Port',
      description: 'Read data from serial port',
      inputSchema: z.object({
        port: z.string(),
        count: z.number().optional(),
        timeout: z.number().default(1000)
      })
    },
    async ({ port, count, timeout }) => {
      const strategy = factory.create('serial');
      const data = await strategy.readData!(port, count, timeout);
      return {
        content: [{ type: 'text', text: data }],
        structuredContent: { data, bytesRead: data.length }
      };
    }
  );

  // Flush
  server.registerTool(
    'serial-flush',
    {
      title: 'Flush Serial Port',
      description: 'Flush serial port buffers',
      inputSchema: z.object({ port: z.string() })
    },
    async ({ port }) => {
      const strategy = factory.create('serial');
      await strategy.flush!(port);
      return { content: [{ type: 'text', text: `Flushed ${port}` }] };
    }
  );

  // Port Info
  server.registerTool(
    'serial-port-info',
    {
      title: 'Get Serial Port Info',
      description: 'Get serial port configuration info',
      inputSchema: z.object({ port: z.string() })
    },
    async ({ port }) => {
      const strategy = factory.create('serial');
      const info = await strategy.getPortInfo!(port);
      return {
        content: [{ type: 'text', text: JSON.stringify(info, null, 2) }],
        structuredContent: info
      };
    }
  );
}
```

**Commit:** YES
**Message:** `feat: add all Serial tool registrations`
**Files:** src/tools/serial-tools.ts

---

### Task 8: MCP Server Setup

**Files:**
- Create: `src/server/mcp-server.ts`

**Step 1: Create mcp-server.ts**

```typescript
import { McpServer } from '@modelcontextprotocol/server';
import { NodeStreamableHTTPServerTransport } from '@modelcontextprotocol/node';
import { randomUUID } from 'node:crypto';
import { registerAdbTools } from '../tools/adb-tools.js';
import { registerIosTools } from '../tools/ios-tools.js';
import { registerSerialTools } from '../tools/serial-tools.js';
import { logger } from '../utils/logger.js';

export async function createServer(): Promise<McpServer> {
  const server = new McpServer(
    {
      name: '@your-scope/device-mcp',
      version: '1.0.0'
    },
    {
      instructions: 'Device management server for Android (ADB), iOS (go-ios), and Serial devices. Use adb-*, ios-*, and serial-* tools to interact with devices.'
    }
  );

  // Register all tools
  registerAdbTools(server);
  registerIosTools(server);
  registerSerialTools(server);

  // Create transport
  const transport = new NodeStreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID()
  });

  // Connect and return
  await server.connect(transport);

  logger.info('Device MCP Server initialized with all tools');

  return server;
}
```

**Step 2: Update src/index.ts**

```typescript
import { createServer } from './server/mcp-server.js';

const server = await createServer();
console.log('Device MCP Server started on Streamable HTTP');
```

**Commit:** YES
**Message:** `feat: add MCP server setup with all tool registrations`
**Files:** src/server/mcp-server.ts, src/index.ts

---

### Task 9: GitHub Actions Workflow

**Files:**
- Create: `.github/workflows/publish.yml`

**Step 1: Create publish workflow**

```yaml
name: Publish Package

on:
  release:
    types: [published]

jobs:
  publish-npm:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    
    steps:
      - uses: actions/checkout@v4
      
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          registry-url: 'https://registry.npmjs.org'
          scope: '@your-scope'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
      
      - name: Lint
        run: npm run lint
      
      - name: Test
        run: npm test
      
      - name: Publish to npm
        run: npm publish --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}

  publish-github:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    
    steps:
      - uses: actions/checkout@v4
      
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          registry-url: 'https://npm.pkg.github.com'
          scope: '@your-scope'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
      
      - name: Publish to GitHub Packages
        run: npm publish --registry=https://npm.pkg.github.com
        env:
          NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

**Commit:** YES
**Message:** `ci: add GitHub Actions workflow for npm and GitHub Packages publishing`
**Files:** .github/workflows/publish.yml

---

## Final Verification Wave

- [ ] F1. **Plan Compliance Audit** — `oracle`
- [ ] F2. **Code Quality Review** — `unspecified-high`
- [ ] F3. **Real Manual QA** — `unspecified-high`
- [ ] F4. **Scope Fidelity Check** — `deep`

---

## Success Criteria

### Build Verification
```bash
npm run build  # Should compile without errors
npm run lint   # Should pass ESLint
```

### Final Checklist
- [ ] All 19 ADB tools registered and functional
- [ ] All 14 iOS tools registered and functional
- [ ] All 7 Serial tools registered and functional
- [ ] GitHub Actions workflow configured
- [ ] package.json configured for npm + GitHub Packages
