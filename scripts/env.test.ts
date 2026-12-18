import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { parseEnv } from 'node:util';
import { nodeProblem } from './check-node.mjs';
import { renderEnv, root } from './env.ts';

test('setup:env replaces every placeholder secret', () => {
  const example = readFileSync(join(root, '.env.example'), 'utf8');
  const env = parseEnv(renderEnv(example, 'pw123', 'p'.repeat(64)));
  assert.equal(env['POSTGRES_PASSWORD'], 'pw123');
  assert.equal(env['DATABASE_URL'], 'postgres://leveleat:pw123@127.0.0.1:5433/leveleat');
  assert.equal(env['PIN_PEPPER'], 'p'.repeat(64));
});

test('the scripts stop on any Node but 22.18 or later', () => {
  for (const version of ['20.20.2', '22.17.0', '23.1.0']) {
    assert.match(nodeProblem(version) ?? '', /use Node 22/);
  }
  assert.equal(nodeProblem('22.18.0'), null);
  assert.equal(nodeProblem('22.23.5'), null);
});
