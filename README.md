# Device MCP Server

MCP server for Android (ADB), iOS (go-ios), and Serial device management.

## Installation

```bash
npm install @liukunup/device-mcp
```

## Usage

```bash
# Start the MCP server
npx @liukunup/device-mcp

# Or run directly from source
npm run build
npm start
```

## Requirements

- Node.js 18+
- ADB (Android SDK) - for Android device management
- go-ios - for iOS device management

## Tools

### ADB Tools (36)

| Tool | Description |
|------|-------------|
| `adb-list-devices` | List connected Android devices |
| `adb-device-info` | Get detailed device properties |
| `adb-screenshot` | Capture device screenshot (base64) |
| `adb-tap` | Tap screen coordinates |
| `adb-swipe` | Swipe gesture |
| `adb-text-input` | Input text |
| `adb-shell` | Execute shell command |
| `adb-push` | Push file to device |
| `adb-pull` | Pull file from device |
| `adb-install` | Install APK (-r flag) |
| `adb-uninstall` | Uninstall app |
| `adb-list-apps` | List installed packages |
| `adb-screenrecord` | Record screen (MP4) |
| `adb-clear-app` | Clear app data |
| `adb-start-app` | Launch app |
| `adb-stop-app` | Force stop app |
| `adb-logcat` | Get logcat output |
| `adb-get-prop` | Get system property |
| `adb-set-prop` | Set system property |
| `adb-connect` | Connect via TCP/IP |
| `adb-disconnect` | Disconnect device |
| `adb-forward` | Forward socket connection |
| `adb-forward-list` | List forward connections |
| `adb-forward-remove` | Remove forward |
| `adb-reverse` | Reverse socket connection |
| `adb-reverse-list` | List reverse connections |
| `adb-reverse-remove` | Remove reverse |
| `adb-pair` | Pair with device |
| `adb-get-serialno` | Get serial number |
| `adb-get-state` | Get device state |
| `adb-reboot` | Reboot device |
| `adb-tcpip` | Restart adbd in TCP/IP mode |
| `adb-root` | Restart adbd with root |
| `adb-unroot` | Restart adbd without root |
| `adb-start-server` | Start adb server |
| `adb-kill-server` | Kill adb server |

### iOS Tools (32)

| Tool | Description |
|------|-------------|
| `ios-list-devices` | List connected iOS devices |
| `ios-device-info` | Get device details |
| `ios-screenshot` | Capture screenshot |
| `ios-pair` | Pair device |
| `ios-unpair` | Unpair device |
| `ios-connect` | Connect to device |
| `ios-disconnect` | Disconnect device |
| `ios-list-apps` | List installed apps |
| `ios-install` | Install IPA |
| `ios-uninstall` | Uninstall app |
| `ios-launch` | Launch app |
| `ios-kill` | Kill app |
| `ios-syslog` | Get system log |
| `ios-forward` | Port forwarding |
| `ios-info` | Extended device info |
| `ios-battery` | Battery information |
| `ios-reboot` | Reboot device |
| `ios-sysmontap` | System stats (CPU/MEM) |
| `ios-devicename` | Get device name |
| `ios-lang` | Get/set language |
| `ios-setlocation` | Set GPS location |
| `ios-resetlocation` | Reset location |
| `ios-ax` | Accessibility inspector |
| `ios-diagnostics` | Diagnostic info |
| `ios-diskspace` | Disk space info |
| `ios-mobilegestalt` | Query mobilegestalt keys |
| `ios-lockdown` | Query lockdown values |
| `ios-pcap` | Packet capture |
| `ios-date` | Get device date |
| `ios-readpair` | Pair record info |
| `ios-wda` | WebDriverAgent runner |
| `ios-dproxy` | Debug proxy |

### Serial Tools (7)

| Tool | Description |
|------|-------------|
| `serial-list-ports` | List available ports |
| `serial-open` | Open port |
| `serial-close` | Close port |
| `serial-write` | Write data |
| `serial-read` | Read data |
| `serial-flush` | Flush buffers |
| `serial-port-info` | Get port info |

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Test
npm test

# Lint
npm run lint
```

## Publishing

The package is published to both npm and GitHub Packages via GitHub Actions on release.

```yaml
# .github/workflows/publish.yml
on:
  release:
    types: [published]
```

Requires secrets:
- `NPM_TOKEN` - for npmjs.com
- `GITHUB_TOKEN` - automatically provided for GitHub Packages

## Architecture

```
┌─────────────────────────────────────────┐
│           MCP Server (@liukunup)          │
├─────────────────────────────────────────┤
│  Tools (75 total)                        │
│  ├── ADB Tools (36)                      │
│  ├── iOS Tools (32)                      │
│  └── Serial Tools (7)                    │
├─────────────────────────────────────────┤
│  Strategies (Strategy Pattern)            │
│  ├── AdbStrategy                         │
│  ├── IosStrategy                         │
│  └── SerialStrategy                      │
├─────────────────────────────────────────┤
│  DeviceFactory (Factory Pattern)         │
└─────────────────────────────────────────┘
```
