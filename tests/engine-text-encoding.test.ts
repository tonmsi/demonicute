import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

test('shipped engine messages contain no UTF-8 text decoded as Windows-1252', () => {
  const directory = new URL('../src/engine/', import.meta.url);
  for (const name of readdirSync(directory).filter(name => name.endsWith('.js'))) {
    const text = readFileSync(new URL(name, directory), 'utf8');
    assert.doesNotMatch(text, /\u00c3|\u00c2[\u0080-\u00bf]|\u00e2[\u0080-\u00bf\u02dc\u20ac]|\ufffd/u, name);
  }
});
