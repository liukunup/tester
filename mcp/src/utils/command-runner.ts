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
      const err = error as { stdout?: string; stderr?: string; code?: number; message?: string };
      return {
        success: false,
        stdout: err.stdout?.trim() || '',
        stderr: err.stderr?.trim() || (error instanceof Error ? error.message : String(error)),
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