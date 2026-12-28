// Tests for the paths outside this project that the Chat mode may read ("agentFolders" in tools/config.json).
// Run: node --test app/agent_paths.test.js
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { agentFolders } = require('./mode_kit');

let dir, file;
before(() => {
  dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'agent-paths-')));
  file = path.join(dir, 'profile.md');
  fs.writeFileSync(file, '# Me\n');
});
after(() => fs.rmSync(dir, { recursive: true, force: true }));

describe('agentFolders', () => {
  it('accepts a folder', () => assert.deepStrictEqual(agentFolders([dir]), [dir]));
  it('accepts a single file, without its folder', () => assert.deepStrictEqual(agentFolders([file]), [file]));
  it('skips a path that does not exist', () => assert.deepStrictEqual(agentFolders([path.join(dir, 'gone')]), []));
  it('skips a drive root and the whole home folder', () => {
    assert.deepStrictEqual(agentFolders([path.parse(dir).root, os.homedir()]), []);
  });
});
