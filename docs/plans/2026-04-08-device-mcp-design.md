# Device Management MCP Server - Design Document

**Date**: 2026-04-08  
**Status**: Approved

---

## 1. Overview

A TypeScript MCP server that provides tools for managing Android devices (via ADB), iOS devices (via go-ios), and serial port devices. Uses the Strategy + Factory design pattern for flexible device operation abstraction.

---

## 2. Architecture

### 2.1 High-Level Structure

```
┌─────────────────────────────────────────────────────────────┐
│                     MCP Server (TypeScript)                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │
│  │  ADB Tools  │  │ go-ios Tools│  │Serial Tools │          │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘          │
│         │                │                │                 │
│  ┌──────▼──────┐  ┌──────▼──────┐  ┌──────▼──────┐         │
│  │ ADBStrategy │  │iOSStrategy  │  │SerialStrategy│         │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘         │
│         │                │                │                 │
│  ┌──────▼─────────────────▼─────────────────▼──────┐      │
│  │              DeviceFactory                       │      │
│  └───────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 Design Patterns

- **Strategy Pattern**: Each device type implements `DeviceStrategy` interface, enabling interchangeable algorithms
- **Factory Pattern**: `DeviceFactory` creates device strategy instances based on type
- **Facade Pattern**: Each strategy wraps complex CLI tooling with simple async methods

---

## 3. Directory Structure

```
src/
├── index.ts                       # Server entry point
├── server/
│   └── mcp-server.ts             # MCP server setup & tool registration
├── devices/
│   ├── interfaces/
│   │   ├── device.interface.ts    # DeviceStrategy interface
│   │   └── command-result.ts      # Command result types
│   ├── factory/
│   │   └── device-factory.ts     # Factory for creating devices
│   └── strategies/
│       ├── adb.strategy.ts        # ADB implementation
│       ├── ios.strategy.ts        # go-ios implementation
│       └── serial.strategy.ts     # Serial implementation
├── tools/
│   ├── adb-tools.ts              # ADB tool definitions
│   ├── ios-tools.ts              # iOS tool definitions
│   └── serial-tools.ts           # Serial tool definitions
└── utils/
    ├── command-runner.ts         # CLI command execution
    └── logger.ts                  # Logging utility
```

---

## 4. Core Interfaces

### 4.1 DeviceStrategy Interface

```typescript
export interface DeviceStrategy {
  readonly deviceType: 'adb' | 'ios' | 'serial';

  // Connection
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  isConnected(): boolean;

  // Device Info
  listDevices(): Promise<DeviceInfo[]>;
  getDeviceInfo(deviceId: string): Promise<DeviceDetails>;

  // File Operations
  pushFile?(deviceId: string, local: string, remote: string): Promise<void>;
  pullFile?(deviceId: string, remote: string, local: string): Promise<void>;

  // App Management
  installApp?(deviceId: string, path: string): Promise<void>;
  uninstallApp?(deviceId: string, bundleId: string): Promise<void>;
  listApps?(deviceId: string): Promise<string[]>;

  // Screen Operations
  screenshot?(deviceId: string): Promise<string>; // base64
  tap?(deviceId: string, x: number, y: number): Promise<void>;
  swipe?(deviceId: string, x1: number, y1: number, x2: number, y2: number): Promise<void>;

  // Shell/Command
  shell?(deviceId: string, command: string): Promise<string>;
}
```

### 4.2 DeviceInfo Types

```typescript
export interface DeviceInfo {
  id: string;
  type: string;
  status: 'online' | 'offline' | 'unauthorized';
}

export interface DeviceDetails extends DeviceInfo {
  properties: Record<string, string>;
  model?: string;
  manufacturer?: string;
  osVersion?: string;
}
```

---

## 5. Tool Categories

### 5.1 ADB Tools

| Tool Name | Description | Parameters |
|-----------|-------------|------------|
| `adb-list-devices` | List connected Android devices | None |
| `adb-device-info` | Get detailed device properties | `deviceId` |
| `adb-screenshot` | Capture device screenshot | `deviceId` |
| `adb-tap` | Tap screen coordinates | `deviceId`, `x`, `y` |
| `adb-swipe` | Swipe gesture | `deviceId`, `x1`, `y1`, `x2`, `y2` |
| `adb-text-input` | Input text | `deviceId`, `text` |
| `adb-shell` | Execute shell command | `deviceId`, `command` |
| `adb-push` | Push file to device | `deviceId`, `localPath`, `remotePath` |
| `adb-pull` | Pull file from device | `deviceId`, `remotePath`, `localPath` |
| `adb-install` | Install APK | `deviceId`, `apkPath` |
| `adb-uninstall` | Uninstall app | `deviceId`, `packageName` |
| `adb-list-apps` | List installed packages | `deviceId` |
| `adb-screenrecord` | Record screen | `deviceId`, `durationSecs` |
| `adb-clear-app` | Clear app data | `deviceId`, `packageName` |
| `adb-start-app` | Launch app | `deviceId`, `packageName`, `activity?` |
| `adb-stop-app` | Force stop app | `deviceId`, `packageName` |
| `adb-logcat` | Get logcat output | `deviceId`, `filter?`, `count?` |
| `adb-get-prop` | Get system property | `deviceId`, `property` |
| `adb-set-prop` | Set system property | `deviceId`, `property`, `value` |

### 5.2 go-ios Tools

| Tool Name | Description | Parameters |
|-----------|-------------|------------|
| `ios-list-devices` | List connected iOS devices | None |
| `ios-device-info` | Get device details | `deviceId` |
| `ios-screenshot` | Capture device screenshot | `deviceId` |
| `ios-pair` | Pair device | `deviceId` |
| `ios-unpair` | Unpair device | `deviceId` |
| `ios-connect` | Connect to device | `deviceId` |
| `ios-disconnect` | Disconnect device | `deviceId` |
| `ios-list-apps` | List installed apps | `deviceId` |
| `ios-install` | Install IPA | `deviceId`, `ipaPath` |
| `ios-uninstall` | Uninstall app | `deviceId`, `bundleId` |
| `ios-launch` | Launch app | `deviceId`, `bundleId` |
| `ios-kill` | Kill app | `deviceId`, `bundleId` |
| `ios-syslog` | Get system log | `deviceId`, `count?` |
| `ios-forward` | Port forwarding | `deviceId`, `localPort`, `remotePort` |

### 5.3 Serial Tools

| Tool Name | Description | Parameters |
|-----------|-------------|------------|
| `serial-list-ports` | List available serial ports | None |
| `serial-open` | Open serial port | `port`, `baudRate?` |
| `serial-close` | Close serial port | `port` |
| `serial-write` | Write data | `port`, `data`, `encoding?` |
| `serial-read` | Read data | `port`, `count?`, `timeout?` |
| `serial-flush` | Flush buffers | `port` |
| `serial-port-info` | Get port configuration | `port` |

---

## 6. MCP Server Configuration

```typescript
// Transport: Streamable HTTP (recommended)
const transport = new NodeStreamableHTTPServerTransport({
  sessionIdGenerator: () => randomUUID()
});

// Server options
const server = new McpServer({
  name: '@your-scope/device-mcp',
  version: '1.0.0'
}, {
  instructions: 'Device management server for Android (ADB), iOS (go-ios), and Serial devices.'
});

await server.connect(transport);
```

---

## 7. Packaging & Publishing

### 7.1 npm Configuration

```json
{
  "name": "@your-scope/device-mcp",
  "version": "1.0.0",
  "description": "MCP server for Android, iOS, and Serial device management",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "files": ["dist"],
  "scripts": {
    "build": "tsc",
    "prepublishOnly": "npm run build",
    "publish:npm": "npm publish --access public",
    "publish:github": "npm publish --registry=https://npm.pkg.github.com"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "zod": "^3.25.0",
    "serialport": "^10.0.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "@types/node": "^20.0.0"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}
```

### 7.2 GitHub Actions Workflow

Publish to both npm and GitHub Packages on release:

```yaml
# .github/workflows/publish.yml
on:
  release:
    types: [published]

jobs:
  publish:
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
      - run: npm ci
      - run: npm run build
      - run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
      - run: npm publish --registry=https://npm.pkg.github.com
        env:
          NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

---

## 8. Dependencies

### 8.1 External CLI Tools (must be installed separately)

| Tool | Purpose | Installation |
|------|---------|--------------|
| `adb` | Android Debug Bridge | Android SDK platform-tools |
| `ios` (go-ios) | iOS device management | `go install github.com/danielpaulus/go-ios@latest` |
| Node SerialPort | Serial communication | npm package |

### 8.2 npm Packages

| Package | Version | Purpose |
|---------|---------|---------|
| `@modelcontextprotocol/sdk` | ^1.0.0 | MCP server framework |
| `zod` | ^3.25.0 | Schema validation |
| `serialport` | ^10.0.0 | Serial port communication |

---

## 9. Error Handling

All tools return structured results with `isError` flag when commands fail:

```typescript
// On success
return {
  content: [{ type: 'text', text: result }],
  structuredContent: { result }
};

// On error
return {
  content: [{ type: 'text', text: `Error: ${error.message}` }],
  isError: true
};
```

---

## 10. Guards & Assumptions

1. **CLI Availability**: ADB and go-ios must be installed and in PATH
2. **Permissions**: USB debugging must be authorized on devices
3. **Serial Ports**: Requires read/write access to `/dev/tty.*` or `COM.*`
4. **Node.js**: Version 18 or higher required
