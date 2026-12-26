import { describe, it, expect } from 'vitest';
import * as core from './index';
import { hashSync } from 'bcryptjs';
import * as fs from 'fs';
import * as path from 'path';

describe('core barrel exports', () => {
  it('exports all expected symbols', () => {
    expect(typeof core.signToken).toBe('function');
    expect(typeof core.verifyToken).toBe('function');
    expect(typeof core.verifyPassword).toBe('function');
    expect(typeof core.safeCompare).toBe('function');
    expect(typeof core.resolveConfig).toBe('function');
    expect(typeof core.checkCredentials).toBe('function');
  });

  it('never imports next/headers (static check)', () => {
    const barrelPath = path.resolve(__dirname, './index.ts');
    const src = fs.readFileSync(barrelPath, 'utf8');
    expect(src).not.toMatch(/next\/headers/);
    expect(src).not.toMatch(/from ['"]next/);
  });
});

describe('end-to-end flows', () => {
  it('signs and verifies a token with resolved secretBytes', async () => {
    const cfg = core.resolveConfig({
      secret: 'test-secret',
      user: 'alice',
      password: 'pass123',
    });
    const token = await core.signToken({ sub: 'alice', role: 'admin' }, cfg.secretBytes, '1h');
    const result = await core.verifyToken<{ sub: string; role: string }>(token, cfg.secretBytes);
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.payload.sub).toBe('alice');
      expect(result.payload.role).toBe('admin');
    }
  });

  it('rejects tampered tokens', async () => {
    const cfg = core.resolveConfig({
      secret: 'test-secret',
      user: 'alice',
      password: 'pass123',
    });
    const token = await core.signToken({ sub: 'alice' }, cfg.secretBytes, '1h');
    const result = await core.verifyToken(token, new TextEncoder().encode('wrong-secret'));
    expect(result.valid).toBe(false);
  });

  it('verifies bcrypt password against hash', () => {
    const password = 'my-secret';
    const hash = hashSync(password, 10);
    expect(core.verifyPassword(password, hash)).toBe(true);
    expect(core.verifyPassword('wrong', hash)).toBe(false);
  });

  it('verifies plaintext password fallback', () => {
    expect(core.verifyPassword('pass', undefined, 'pass')).toBe(true);
    expect(core.verifyPassword('pass', undefined, 'wrong')).toBe(false);
  });

  it('safeCompare returns true for equal strings, false otherwise', () => {
    expect(core.safeCompare('abc', 'abc')).toBe(true);
    expect(core.safeCompare('abc', 'abd')).toBe(false);
    expect(core.safeCompare('abc', 'ab')).toBe(false);
  });

  it('checkCredentials returns true for valid credentials', () => {
    const cfg = core.resolveConfig({
      secret: 'test-secret',
      user: 'alice',
      password: 'pass123',
    });
    expect(core.checkCredentials(cfg, 'alice', 'pass123')).toBe(true);
    expect(core.checkCredentials(cfg, 'alice', 'wrong')).toBe(false);
    expect(core.checkCredentials(cfg, 'bob', 'pass123')).toBe(false);
    expect(core.checkCredentials(cfg, undefined, 'pass123')).toBe(false);
    expect(core.checkCredentials(cfg, 'alice', undefined)).toBe(false);
  });

  it('checkCredentials works with bcrypt hash', () => {
    const hash = hashSync('hashed-pass', 10);
    const cfg = core.resolveConfig({
      secret: 'test-secret',
      user: 'bob',
      passwordHash: hash,
    });
    expect(core.checkCredentials(cfg, 'bob', 'hashed-pass')).toBe(true);
    expect(core.checkCredentials(cfg, 'bob', 'wrong')).toBe(false);
  });
});