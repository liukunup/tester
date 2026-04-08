---
name: tester
description: Use when you need to create test scripts for Android (ADB), iOS (go-ios), or Serial devices using the Device MCP server
---

# Tester Skill - Device MCP Test Script Generator

## Overview

Generate automated test scripts for device management using the Device MCP server tools.

**Use when:**
- Creating automated tests for Android devices via ADB
- Creating automated tests for iOS devices via go-ios
- Creating automated tests for Serial port communication
- Generating test scripts for CI/CD pipelines

## Prerequisites

- Device MCP Server running (`npx @liukunup/device-mcp`)
- ADB installed (for Android tests)
- go-ios installed (for iOS tests)
- Serial devices connected (for Serial tests)

## Test Script Generation

### 1. Android (ADB) Test Scripts

Generate shell scripts using ADB tools:

```bash
#!/bin/bash
# android_test.sh - Example Android device test

# List devices
DEVICES=$(adb devices -l | grep device | awk '{print $1}')
for DEVICE in $DEVICES; do
    echo "Testing device: $DEVICE"
    
    # Test screenshot
    adb -s $DEVICE exec-out screencap -p > screenshot_$DEVICE.png
    
    # Test shell
    adb -s $DEVICE shell pm list packages
    
    # Test app install (example)
    # adb -s $DEVICE install -r test.apk
done
```

### 2. iOS (go-ios) Test Scripts

Generate scripts using go-ios tools:

```bash
#!/bin/bash
# ios_test.sh - Example iOS device test

UDID=$(ios list | grep -A1 DeviceID | head -1 | awk '{print $2}')
echo "Testing device: $UDID"

# Screenshot
ios screenshot --udid $UDID --output screenshot.png

# List apps
ios apps --udid $UDID --list

# Launch app
# ios launch --udid $UDID com.example.app
```

### 3. Serial Test Scripts

Generate Python or shell scripts for serial communication:

```python
#!/usr/bin/env python3
# serial_test.py - Example Serial port test

import serial
import time

def test_serial_port(port='/dev/ttyUSB0', baudrate=9600):
    with serial.Serial(port, baudrate, timeout=1) as ser:
        # Write test
        ser.write(b'Hello Device\r\n')
        time.sleep(0.5)
        
        # Read response
        if ser.in_waiting:
            response = ser.read(ser.in_waiting)
            print(f"Response: {response}")
            
        return True

if __name__ == '__main__':
    test_serial_port()
```

## MCP Tool Mapping

### ADB Test Generation

| Test Case | MCP Tool | Shell Command |
|-----------|----------|---------------|
| Device presence | `adb-list-devices` | `adb devices -l` |
| Screenshot test | `adb-screenshot` | `adb exec-out screencap -p` |
| Tap test | `adb-tap` | `adb shell input tap X Y` |
| Swipe test | `adb-swipe` | `adb shell input swipe X1 Y1 X2 Y2` |
| Text input test | `adb-text-input` | `adb shell input text "..."` |
| App install test | `adb-install` | `adb install -r app.apk` |
| App uninstall test | `adb-uninstall` | `adb uninstall package` |
| Logcat test | `adb-logcat` | `adb logcat -d -m 100` |
| Shell test | `adb-shell` | `adb shell "command"` |

### iOS Test Generation

| Test Case | MCP Tool | go-ios Command |
|-----------|----------|----------------|
| Device presence | `ios-list-devices` | `ios list` |
| Screenshot test | `ios-screenshot` | `ios screenshot` |
| App install test | `ios-install` | `ios install --path=app.ipa` |
| App launch test | `ios-launch` | `ios launch bundleId` |
| Syslog test | `ios-syslog` | `ios syslog --count 100` |

## Test Script Templates

### Template 1: Device Health Check

```bash
#!/bin/bash
# health_check.sh - Device health verification

echo "=== Device Health Check ==="
echo "Timestamp: $(date)"
echo ""

# ADB Health Check
if command -v adb &> /dev/null; then
    echo "--- Android Devices ---"
    adb devices -l
    echo ""
fi

# iOS Health Check  
if command -v ios &> /dev/null; then
    echo "--- iOS Devices ---"
    ios list devices
    echo ""
fi

echo "Health check complete"
```

### Template 2: Screenshot Capture Suite

```bash
#!/bin/bash
# screenshot_suite.sh - Capture screenshots from all devices

OUTPUT_DIR="./screenshots"
mkdir -p $OUTPUT_DIR

# Android Screenshots
for device in $(adb devices | grep device$ | cut -f1); do
    model=$(adb -s $device shell getprop ro.product.model)
    adb -s $device exec-out screencap -p > "$OUTPUT_DIR/android_${model}.png"
    echo "Captured: android_${model}.png"
done

# iOS Screenshots
ios list devices | while read line; do
    udid=$(echo $line | grep DeviceID | awk '{print $2}')
    if [ -n "$udid" ]; then
        ios screenshot --udid $udid --output "$OUTPUT_DIR/ios_${udid}.png"
        echo "Captured: ios_${udid}.png"
    fi
done
```

### Template 3: App Installation Test

```bash
#!/bin/bash
# install_test.sh - Test app installation on all devices

APK_PATH="${1:-test.apk}"
IPA_PATH="${2:-test.ipa}"

# ADB Install Test
if [ -f "$APK_PATH" ]; then
    for device in $(adb devices | grep device$ | cut -f1); do
        echo "Installing $APK_PATH on $device"
        adb -s $device install -r "$APK_PATH"
    done
fi

# iOS Install Test
if [ -f "$IPA_PATH" ]; then
    for udid in $(ios list | grep DeviceID | awk '{print $2}'); do
        echo "Installing $IPA_PATH on $udid"
        ios install --udid $udid --path "$IPA_PATH"
    done
fi
```

## Test Execution

### Run All Tests

```bash
# Make scripts executable
chmod +x *.sh

# Execute
./health_check.sh
./screenshot_suite.sh
./install_test.sh
```

### CI/CD Integration

```yaml
# .github/workflows/device-tests.yml
name: Device Tests

on: [push, pull_request]

jobs:
  android-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: ./health_check.sh
      
  ios-test:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v4
      - run: ./health_check.sh
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Device not found | Check USB debugging/developer mode enabled |
| Permission denied | Run `adb kill-server && adb start-server` |
| iOS pair fails | Ensure device trusts host computer |
| Serial port busy | Check if another process is using port |
