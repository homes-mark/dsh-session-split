import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const source = await readFile(new URL('src/client.js', root), 'utf8');
const manifest = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));

test('retains the conversation facet for split-view snapshots', () => {
  assert.match(source, /facets:\s*\{\s*conversation:\s*true\s*\}/);
});

test('waits for the Session status sub-service it decorates', () => {
  const match = source.match(/inject:\s*\[([^\]]+)\],\s*\n\s*apply\(ctx\)/);
  assert.ok(match);
  const services = [...match[1].matchAll(/'([^']+)'/g)].map(item => item[1]);
  assert.ok(services.includes('uiSession'));
  assert.ok(services.includes('uiSession.sessionStatus'));
});

test('declares its client package edges and supported runtime', () => {
  for (const dependency of [
    '@deepseek-ai/dsh-client-locale',
    '@deepseek-ai/dsh-client-ui-session',
    '@deepseek-ai/dsh-client-ui-session-status',
    '@deepseek-ai/dsh-client-ui-sidebar',
    '@deepseek-ai/dsh-client-ui-sidebar-right',
  ]) {
    assert.ok(manifest.dsh.client.inject.includes(dependency), dependency);
  }
  assert.equal(manifest.engines.dsh, '>=0.3.0-rc.3 <0.4.0');
});
