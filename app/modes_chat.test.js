// Tests for the two kinds of Chat. Only the prompt text is built: Claude is never called and no chat is created.
// Run: node --test app/modes_chat.test.js
const { describe, it, after } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'grind-chat-'));
process.env.GRIND_DATA = DATA;   // before the require: it decides where the attempt log is read from
const { CHAT } = require('./modes_chat');
after(() => fs.rmSync(DATA, { recursive: true, force: true }));

const HINTS = [
  /HINTS FIRST/,
  /practice problem, give one hint or question at a time/,
  /Do not give the approach, the pattern name or code until they have tried and ask for it a second time/,
  /not about solving a problem are answered normally/,
];

describe('chat kinds', () => {
  it('offers straight answers first, then hints first', () => {
    assert.deepStrictEqual(CHAT.kinds.map((k) => [k.id, k.label]), [['open', 'Straight answers'], ['hints', 'Hints first']]);
  });
  it('starts open unless hints are asked for', () => {
    const kind = (body) => CHAT.prepare({ text: 'hello', ...body }).kind;
    assert.deepStrictEqual([kind({}), kind({ kind: '' }), kind({ kind: 'open' }), kind({ kind: 'hints' })], ['open', 'open', 'open', 'hints']);
    assert.match(CHAT.prepare({ text: 'hello', kind: 'drill' }).error, /Straight answers or Hints first/);
  });
  it('adds the hint rules for hints, and drops the line saying there are none', () => {
    const text = CHAT.system({ kind: 'hints' });
    for (const re of HINTS) assert.match(text, re);
    assert.doesNotMatch(text, /no special rules/);
  });
  it('leaves them out for open, and for chats saved without a kind', () => {
    const open = CHAT.system({ kind: 'open' });
    assert.match(open, /There are no special rules in this mode/);
    for (const re of HINTS) assert.doesNotMatch(open, re);
    assert.strictEqual(CHAT.system({ kind: '' }), open);
    assert.strictEqual(CHAT.system({}), open);
  });
});
