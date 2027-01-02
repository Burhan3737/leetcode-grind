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
const { render } = require('./agent');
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

describe('the saved markdown of a chat', () => {
  // render() only builds the text: nothing is written
  const facts = (mode, kind) => render({ mode, kind, startedAt: 0, title: 't', messages: [], met: [], targets: [] })
    .split('\n').find((l) => l.includes(' mode'));

  it('says Hints first for hints, and no kind for straight answers', () => {
    assert.match(facts('chat', 'hints'), /^Chat mode \(Hints first\) · started /);
    for (const kind of ['open', '']) assert.match(facts('chat', kind), /^Chat mode · started /, kind);
  });
  it('still shows the kind of the other modes', () => {
    assert.match(facts('patterns', 'drill'), /^Patterns mode \(drill\) · /);
  });
});
