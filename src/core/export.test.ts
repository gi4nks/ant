import { describe, expect, it } from 'vitest';
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

describe('./core export (built artifacts)', () => {
  it('ESM bundle dist/core.mjs exists and exposes signToken', () => {
    const bundlePath = resolve(process.cwd(), 'dist/core.mjs');
    if (!existsSync(bundlePath)) {
      throw new Error(`${bundlePath} not found. Run 'npm run build' first.`);
    }

    // Use plain Node (no TS source loading) to verify the built ESM bundle.
    const output = execSync(`node --input-type=module -e "import('${bundlePath}').then(m => { console.log(typeof m.signToken); })"`, {
      encoding: 'utf-8',
      timeout: 5000,
    }).trim();

    expect(output).toBe('function');
  });

  it('CJS bundle dist/core.js exists and exposes signToken', () => {
    const bundlePath = resolve(process.cwd(), 'dist/core.js');
    if (!existsSync(bundlePath)) {
      throw new Error(`${bundlePath} not found. Run 'npm run build' first.`);
    }

    const output = execSync(`node -e "const m = require('${bundlePath}'); console.log(typeof m.signToken);"`, {
      encoding: 'utf-8',
      timeout: 5000,
    }).trim();

    expect(output).toBe('function');
  });
});