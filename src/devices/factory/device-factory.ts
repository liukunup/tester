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