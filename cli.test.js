const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { join } = require('node:path');
const { test } = require('node:test');
const { scan } = require('./cli');

test('finds nested and numbered tasks and preserves their line numbers', () => {
  const input = '# Plan\r\n- [ ] Review\r\n  1. [X] Draft\r\n+ [ ]\r\n- ordinary';
  assert.deepEqual(scan(input), [
    { line: 2, done: false, text: 'Review' },
    { line: 3, done: true, text: 'Draft' },
    { line: 4, done: false, text: '' }
  ]);
});

test('skips fenced examples and resumes at a matching closing fence', () => {
  const input = ['~~~~md', '- [ ] example', '~~~', '- [ ] still fenced', '~~~~', '* [x] real'];
  assert.deepEqual(scan(input.join('\n')), [{ line: 6, done: true, text: 'real' }]);
});

test('reads stdin and reports JSON totals', () => {
  const result = spawnSync(process.execPath, [join(__dirname, 'cli.js'), '--json', '-'], {
    input: '- [x] Draft\n- [ ] Review',
    encoding: 'utf8'
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), {
    total: 2,
    done: 1,
    pending: 1,
    tasks: [
      { line: 1, done: true, text: 'Draft' },
      { line: 2, done: false, text: 'Review' }
    ]
  });
});
