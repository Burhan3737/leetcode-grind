// Tests for tools/private_check.js. Each one runs real git commits and pushes in a throwaway repo with a local "remote".
// Run: node --test tools/private_check.test.js
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const { execFile } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const SCRIPT = path.join(__dirname, 'private_check.js');
const TERMS = '# made-up terms\nAcmeCorp\nask: Globex\n';
let box, template;   // template: a ready repo and its remote, built once and copied for each test

// Git without this machine's config, so the results don't depend on it.
function cleanEnv() {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/i.test(k)));
  return {
    ...env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(box, 'empty-config'),
    GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.com',
    GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.com',
  };
}

function run(cwd, cmd, args) {
  return new Promise((resolve) => {
    execFile(cmd, args, { cwd, env: cleanEnv() }, (err, stdout, stderr) => resolve({ ok: !err, out: stdout + stderr }));
  });
}

function repoAt(root) {
  const dir = path.join(root, 'work');
  const repo = {
    dir,
    git: (...args) => run(dir, 'git', args),
    install: () => run(dir, process.execPath, ['tools/private_check.js', 'install']),
    write(file, text) {
      fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
      fs.writeFileSync(path.join(dir, file), text);
    },
    async must(...args) {
      const r = await repo.git(...args);
      assert.ok(r.ok, `git ${args.join(' ')} failed:\n${r.out}`);
      return r;
    },
    // a commit that skips the commit hooks, to test that the push still catches it
    async sneak(message, ...files) {
      await repo.must('add', ...files);
      await repo.must('commit', '--no-verify', '-m', message);
    },
  };
  return repo;
}

async function buildTemplate() {
  template = path.join(box, 'template');
  fs.mkdirSync(template);
  await run(template, 'git', ['init', '-q', '--template=', '--bare', 'remote.git']);
  await run(template, 'git', ['init', '-q', '--template=', '-b', 'main', 'work']);
  const repo = repoAt(template);
  repo.write('tools/private_check.js', fs.readFileSync(SCRIPT));
  repo.write('.gitignore', 'me/*\n!me/_template.md\nprivate/\n');
  repo.write('me/private-terms.txt', TERMS);
  repo.write('old.md', 'AcmeCorp was already here\nkeep\n');
  await repo.must('remote', 'add', 'origin', '../remote.git');
  await repo.must('add', '.');
  await repo.must('commit', '-q', '-m', 'Base');
  await repo.must('push', '-q', 'origin', 'main');
  const r = await repo.install();
  assert.ok(r.ok, r.out);
}

async function makeRepo() {
  const root = fs.mkdtempSync(path.join(box, 'r-'));
  await fs.promises.cp(template, root, { recursive: true });
  return repoAt(root);
}

function assertBlocked(r, ...mentions) {
  assert.ok(!r.ok, `expected it to be blocked, but it went through:\n${r.out}`);
  for (const m of mentions) assert.ok(r.out.includes(m), `expected "${m}" in:\n${r.out}`);
}

before(async () => {
  box = fs.mkdtempSync(path.join(os.tmpdir(), 'private-check-'));
  fs.writeFileSync(path.join(box, 'empty-config'), '');
  await buildTemplate();
});
after(() => fs.rmSync(box, { recursive: true, force: true, maxRetries: 5 }));

describe('private_check', { concurrency: 4 }, () => {
  it('lets a clean commit and push through', async () => {
    const r = await makeRepo();
    r.write('a.md', 'two pointers\n');
    await r.must('add', 'a.md');
    await r.must('commit', '-m', 'Add a note');
    await r.must('push', 'origin', 'main');
  });

  it('blocks a commit that adds a private term, in any case, and says where', async () => {
    const r = await makeRepo();
    r.write('a.md', 'fine\nmy acmecorp story\n');
    await r.must('add', 'a.md');
    assertBlocked(await r.git('commit', '-m', 'Add a note'), 'a.md:2', 'AcmeCorp');
  });

  it('blocks a file whose name has a private term', async () => {
    const r = await makeRepo();
    r.write('acmecorp prep.md', 'fine\n');
    await r.must('add', '.');
    assertBlocked(await r.git('commit', '-m', 'Add a note'), 'acmecorp prep.md');
  });

  it('blocks a gitignored file that was force-added', async () => {
    const r = await makeRepo();
    r.write('private/x.md', 'fine\n');
    await r.must('add', '-f', 'private/x.md');
    assertBlocked(await r.git('commit', '-m', 'Add a note'), 'private/x.md');
  });

  it('allows removing a line that has a private term', async () => {
    const r = await makeRepo();
    r.write('old.md', 'keep\n');
    await r.must('add', 'old.md');
    await r.must('commit', '-m', 'Remove a line');
    await r.must('push', 'origin', 'main');
  });

  it('stops on an "ask" term until it is confirmed for that one command', async () => {
    const r = await makeRepo();
    r.write('intel.md', 'Globex uses CodeSignal\n');
    await r.must('add', 'intel.md');
    assertBlocked(await r.git('commit', '-m', 'Add intel'), 'intel.md:1', 'private.ok=true');
    await r.must('-c', 'private.ok=true', 'commit', '-m', 'Add intel');
    assertBlocked(await r.git('push', 'origin', 'main'), 'intel.md:1');
    await r.must('-c', 'private.ok=true', 'push', 'origin', 'main');
  });

  it('never lets the confirmation override a private term', async () => {
    const r = await makeRepo();
    r.write('a.md', 'AcmeCorp\n');
    await r.must('add', 'a.md');
    assertBlocked(await r.git('-c', 'private.ok=true', 'commit', '-m', 'Add a note'), 'a.md:1');
  });

  it('ignores a confirmation saved in the repo config', async () => {
    const r = await makeRepo();
    await r.must('config', 'private.ok', 'true');
    r.write('a.md', 'Globex\n');
    await r.must('add', 'a.md');
    assertBlocked(await r.git('commit', '-m', 'Add a note'), 'a.md:1');
  });

  it('blocks a private term in a commit message', async () => {
    const r = await makeRepo();
    r.write('a.md', 'fine\n');
    await r.must('add', 'a.md');
    assertBlocked(await r.git('commit', '-m', 'Add AcmeCorp note'), 'commit message', 'AcmeCorp');
  });

  it('asks before committing a binary file, which it cannot read', async () => {
    const r = await makeRepo();
    r.write('cv.pdf', Buffer.from([37, 80, 68, 70, 0, 1, 2]));
    await r.must('add', 'cv.pdf');
    assertBlocked(await r.git('commit', '-m', 'Add a file'), 'cv.pdf');
    await r.must('-c', 'private.ok=true', 'commit', '-m', 'Add a file');
  });

  it('blocks a push when a term was added and then removed in a later commit', async () => {
    const r = await makeRepo();
    r.write('a.md', 'AcmeCorp\n');
    await r.sneak('One', 'a.md');
    r.write('a.md', 'clean\n');
    await r.sneak('Two', 'a.md');
    assertBlocked(await r.git('push', 'origin', 'main'), 'a.md:1', 'AcmeCorp');
  });

  it('blocks a push with a private term in a commit message', async () => {
    const r = await makeRepo();
    r.write('a.md', 'fine\n');
    await r.sneak('For AcmeCorp', 'a.md');
    assertBlocked(await r.git('push', 'origin', 'main'), 'commit message');
  });

  it('blocks a push with a private term that only a merge commit added', async () => {
    const r = await makeRepo();
    await r.must('checkout', '-q', '-b', 'side');
    r.write('b.md', 'b\n');
    await r.sneak('Side', 'b.md');
    await r.must('checkout', '-q', 'main');
    r.write('a.md', 'a\n');
    await r.sneak('Main', 'a.md');
    await r.must('merge', '--no-commit', '--no-ff', 'side');
    r.write('a.md', 'a\nAcmeCorp\n');
    await r.sneak('Merge', 'a.md');
    assertBlocked(await r.git('push', 'origin', 'main'), 'a.md:2');
  });

  it('checks only unpushed commits when pushing a new branch', async () => {
    const r = await makeRepo();
    await r.must('checkout', '-q', '-b', 'topic');
    r.write('a.md', 'fine\n');
    await r.sneak('Clean', 'a.md');
    await r.must('push', 'origin', 'topic');
    await r.must('push', 'origin', '--delete', 'topic');
  });

  it('blocks a private term in a branch name', async () => {
    const r = await makeRepo();
    await r.must('checkout', '-q', '-b', 'acmecorp-prep');
    assertBlocked(await r.git('push', 'origin', 'acmecorp-prep'), 'acmecorp-prep');
  });

  it('blocks a private term in a tag message', async () => {
    const r = await makeRepo();
    await r.must('tag', '-a', 'v1', '-m', 'Sent to AcmeCorp');
    assertBlocked(await r.git('push', 'origin', 'v1'), 'tag message');
  });

  it('blocks when the terms list is missing or empty, instead of checking nothing', async () => {
    const r = await makeRepo();
    r.write('a.md', 'fine\n');
    await r.must('add', 'a.md');
    r.write('me/private-terms.txt', '# nothing yet\n');
    assertBlocked(await r.git('commit', '-m', 'Add a note'), 'me/private-terms.txt');
    fs.rmSync(path.join(r.dir, 'me/private-terms.txt'));
    assertBlocked(await r.git('commit', '-m', 'Add a note'), 'me/private-terms.txt');
  });

  it('does not overwrite a hook it did not write', async () => {
    const r = await makeRepo();
    const hook = path.join(r.dir, '.git/hooks/pre-push');
    fs.writeFileSync(hook, '#!/bin/sh\necho mine\n');
    assertBlocked(await r.install(), 'pre-push');
    assert.match(fs.readFileSync(hook, 'utf8'), /echo mine/);
  });
});
