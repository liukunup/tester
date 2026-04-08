# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-04-09

### Added

#### ADB Tools (36 total)
- Device management: `adb-list-devices`, `adb-device-info`, `adb-get-serialno`, `adb-get-state`
- Screen operations: `adb-screenshot`, `adb-screenrecord`
- Input: `adb-tap`, `adb-swipe`, `adb-text-input`
- Shell: `adb-shell`
- File transfer: `adb-push`, `adb-pull`
- App management: `adb-install`, `adb-uninstall`, `adb-list-apps`, `adb-clear-app`, `adb-start-app`, `adb-stop-app`
- Properties: `adb-get-prop`, `adb-set-prop`
- Logcat: `adb-logcat`
- Networking: `adb-connect`, `adb-disconnect`, `adb-forward`, `adb-forward-list`, `adb-forward-remove`, `adb-reverse`, `adb-reverse-list`, `adb-reverse-remove`, `adb-pair`
- Device control: `adb-reboot`, `adb-tcpip`, `adb-root`, `adb-unroot`, `adb-start-server`, `adb-kill-server`

#### iOS Tools (32 total)
- Device management: `ios-list-devices`, `ios-device-info`, `ios-devicename`, `ios-info`, `ios-battery`, `ios-diskspace`, `ios-date`
- Connection: `ios-pair`, `ios-unpair`, `ios-connect`, `ios-disconnect`
- App management: `ios-list-apps`, `ios-install`, `ios-uninstall`, `ios-launch`, `ios-kill`
- Screen: `ios-screenshot`
- Logs: `ios-syslog`, `ios-sysmontap`
- Networking: `ios-forward`, `ios-pcap`, `ios-dproxy`
- Location: `ios-setlocation`, `ios-resetlocation`
- Device config: `ios-lang`, `ios-ax`, `ios-diagnostics`, `ios-mobilegestalt`, `ios-lockdown`, `ios-readpair`
- Testing: `ios-wda`, `ios-reboot`

#### Serial Tools (7 total)
- `serial-list-ports`, `serial-open`, `serial-close`
- `serial-write`, `serial-read`, `serial-flush`, `serial-port-info`

### Architecture
- Strategy pattern for device abstractions (AdbStrategy, IosStrategy, SerialStrategy)
- Factory pattern for device instantiation (DeviceFactory)
- CommandRunner utility for CLI execution
- Logger utility with log levels
- Comprehensive error handling with try-catch
- Temp file cleanup in screenshot/screenrecord operations

### Testing
- 88 test cases with Vitest
- Mock-based unit tests for all strategies
- Coverage for ADB (35), iOS (44), Serial (9)

### Documentation
- README with complete tool documentation
- CHANGELOG
- GitHub Actions workflow for npm + GitHub Packages publishing

## [0.0.1] - 2026-04-08

### Added
- Initial project scaffolding
- Basic MCP server structure
- Package configuration for npm/GitHub Packages
