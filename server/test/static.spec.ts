import { mkdtempSync, mkdirSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app-setup';

const dir = mkdtempSync(join(tmpdir(), 'familytree-static-'));
const staticDir = join(dir, 'static');
mkdirSync(staticDir);
mkdirSync(join(staticDir, 'assets'));
writeFileSync(join(staticDir, 'index.html'), '<html>desktop</html>');
writeFileSync(join(staticDir, 'm.html'), '<html>mobile</html>');
writeFileSync(join(staticDir, 'assets', 'app.js'), 'console.log(1)');

process.env.DATABASE_PATH = join(dir, 'test.sqlite');
process.env.SESSION_SECRET = 'test-session-secret-must-be-32b-long';
process.env.BOOTSTRAP_USERNAME = 'zhang';
process.env.BOOTSTRAP_PASSWORD = 'password1';
process.env.NODE_ENV = 'test';
process.env.COOKIE_SECURE = 'false';
process.env.STATIC_DIR = staticDir;

describe('familytree static pages', () => {
  let app: NestExpressApplication;
  let base: string;

  // 与生产 main.ts 相同的生命周期：NestFactory.create 之后、listen 之前挂中间件
  before(async () => {
    app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: false });
    configureApp(app);
    await app.listen(0, '127.0.0.1');
    const address = app.getHttpServer().address();
    assert.ok(address && typeof address === 'object');
    base = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    await app.close();
  });

  it('serves the desktop index at the root', async () => {
    const response = await request(base).get('/');
    assert.equal(response.status, 200);
    assert.equal(response.text, '<html>desktop</html>');
  });

  it('falls back mobile history routes to m.html', async () => {
    for (const path of ['/m', '/m/', '/m/login', '/m/search', '/m/?person=3']) {
      const response = await request(base).get(path);
      assert.equal(response.status, 200);
      assert.equal(response.text, '<html>mobile</html>');
    }
  });

  it('serves assets under the root base and keeps /api excluded', async () => {
    const asset = await request(base).get('/assets/app.js');
    assert.equal(asset.status, 200);
    assert.equal(asset.text, 'console.log(1)');
    const api = await request(base).get('/api/tree');
    assert.equal(api.status, 401);
  });
});
