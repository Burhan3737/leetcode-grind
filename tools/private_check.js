// Stops personal details from reaching this public repo. Git runs it on every commit and push.
//   npm run hooks    -> set it up (once per clone)
//
// The terms to look for are in me/private-terms.txt, which is gitignored. One per line, any case:
//   Some Employer         -> always blocked
//   ask: Some Company     -> blocked until you confirm that one command: git -c private.ok=true push
// It reads added lines, file names, commit messages, and branch and tag names. Files that .gitignore covers are blocked
// too, even if they were force-added. It cannot read binary files (PDF, Word, images), so it asks about those.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const TERMS_FILE = 'me/private-terms.txt';
const HOOKS = ['pre-commit', 'commit-msg', 'pre-push'];
const MARK = 'Installed by tools/private_check.js';
const DIFF = ['--cc', '-U0', '--no-color', '--no-ext-diff', '--no-textconv', '--no-renames', '--diff-filter=d',
  '--src-prefix=a/', '--dst-prefix=b/'];

const findings = [];   // { where, term, ask, text }

function git(args, { input, okCodes = [0] } = {}) {
  const r = spawnSync('git', ['-c', 'core.quotepath=off', '-c', 'log.showSignature=false', ...args],
    { input, encoding: 'utf8', maxBuffer: 1024 ** 3 });
  if (r.error) throw r.error;
  if (!okCodes.includes(r.status)) throw new Error(`git ${args[0]} failed: ${r.stderr.trim()}`);
  return r.stdout;
}

function loadTerms() {
  // a linked worktree has no me/ folder of its own, so fall back to the main one
  const roots = [git(['rev-parse', '--show-toplevel']).trim(), path.dirname(path.resolve(git(['rev-parse', '--git-common-dir']).trim()))];
  const file = roots.map((r) => path.join(r, TERMS_FILE)).find((f) => fs.existsSync(f));
  const lines = file ? fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).map((l) => l.trim()) : [];
  const terms = lines.filter((l) => l && !l.startsWith('#')).map((l) => {
    const ask = /^ask:/i.test(l);
    return { term: ask ? l.slice(4).trim() : l, ask };
  }).filter((t) => t.term);
  if (!terms.length) throw new Error(`${TERMS_FILE} is missing or has no terms, so nothing can be checked. Add one term per line.`);
  return terms;
}

function checkText(terms, text, where) {
  const low = text.toLowerCase();
  for (const { term, ask } of terms) {
    const at = low.indexOf(term.toLowerCase());
    if (at >= 0) findings.push({ where, term, ask, text: text.slice(Math.max(0, at - 40), at + term.length + 40).trim() });
  }
}

function checkMessage(terms, text, where) {
  text.split(/\r?\n/).forEach((line) => checkText(terms, line, where));
}

function checkPaths(terms, names, suffix) {
  if (!names.length) return;
  for (const name of names) checkText(terms, name, `file name ${name}${suffix}`);
  // exit code 1 only means that none of them is ignored
  const ignored = git(['check-ignore', '--no-index', '--stdin', '-z'], { input: names.join('\0'), okCodes: [0, 1] });
  for (const name of ignored.split('\0').filter(Boolean)) {
    findings.push({ where: `${name}${suffix}`, term: 'gitignored file', ask: false, text: '.gitignore keeps this file private' });
  }
}

function checkPatch(terms, patch, suffix) {
  let file = '', lineNo = 0, marks = 0;   // marks: how many +/- columns the hunk has (2 or more in a merge); 0 = not in a hunk
  for (const line of patch.split('\n')) {
    if (line.startsWith('diff --')) {
      marks = 0;
      file = line.replace(/^diff --(git a\/.* b\/|cc |combined )/, '');
    } else if (line.startsWith('@@')) {
      marks = line.match(/^@+/)[0].length - 1;
      lineNo = Number(line.match(/\+(\d+)/)[1]);
    } else if (!marks) {
      if (/^Binary files .* differ$/.test(line)) {
        findings.push({ where: `${file}${suffix}`, term: 'binary file', ask: true, text: 'this check cannot read it, so look at it yourself' });
      }
    } else {
      const head = line.slice(0, marks);
      if (head.includes('-') || line.startsWith('\\')) continue;
      if (head.includes('+')) checkText(terms, line.slice(marks).replace(/\r$/, ''), `${file}:${lineNo}${suffix}`);
      lineNo += 1;
    }
  }
}

function checkCommit(terms, sha) {
  const suffix = ` (commit ${sha.slice(0, 7)})`;
  checkMessage(terms, git(['show', '-s', '--format=%B', sha]), `commit message${suffix}`);
  checkPaths(terms, git(['show', '--format=', '--name-only', '-z', ...DIFF, sha]).split('\0').filter(Boolean), suffix);
  checkPatch(terms, git(['show', '--format=', '-p', ...DIFF, sha]), suffix);
}

const checks = {
  'pre-commit'(terms) {
    const diff = ['diff', '--cached', ...DIFF.filter((a) => a !== '--cc')];
    checkPaths(terms, git([...diff, '--name-only', '-z']).split('\0').filter(Boolean), '');
    checkPatch(terms, git([...diff, '-p']), '');
  },
  'commit-msg'(terms, file) {
    const message = fs.readFileSync(file, 'utf8').split(/^# -+ >8 -+$/m)[0];   // what follows is the diff git commit -v shows
    checkMessage(terms, message.split('\n').filter((l) => !l.startsWith('#')).join('\n'), 'commit message');
  },
  'pre-push'(terms) {
    const seen = new Set();
    for (const line of fs.readFileSync(0, 'utf8').split('\n').filter(Boolean)) {
      const [, localSha, remoteRef, remoteSha] = line.split(' ');
      if (/^0+$/.test(localSha)) continue;   // deleting a remote branch sends nothing
      checkText(terms, remoteRef, `name ${remoteRef}`);
      if (git(['cat-file', '-t', localSha]).trim() === 'tag') {
        checkMessage(terms, git(['cat-file', 'tag', localSha]).split('\n\n').slice(1).join('\n\n'), `tag message (${remoteRef})`);
      }
      const known = !/^0+$/.test(remoteSha) && spawnSync('git', ['cat-file', '-e', remoteSha]).status === 0;
      const range = [localSha, '--not', '--remotes', ...(known ? [remoteSha] : [])];
      for (const sha of git(['rev-list', '--reverse', ...range]).split('\n').filter(Boolean)) {
        if (!seen.has(sha)) checkCommit(terms, sha);
        seen.add(sha);
      }
    }
  },
};

function install() {
  const dir = path.resolve(git(['rev-parse', '--git-path', 'hooks']).trim());
  fs.mkdirSync(dir, { recursive: true });
  const foreign = HOOKS.filter((h) => fs.existsSync(path.join(dir, h)) && !fs.readFileSync(path.join(dir, h), 'utf8').includes(MARK));
  if (foreign.length) throw new Error(`you already have your own hooks here, and nothing was changed: ${foreign.join(', ')} (in ${dir})`);
  for (const h of HOOKS) {
    fs.writeFileSync(path.join(dir, h), `#!/bin/sh\n# ${MARK}\nexec node tools/private_check.js ${h} "$@"\n`, { mode: 0o755 });
  }
  console.log(`Installed ${HOOKS.join(', ')}. Your private terms go in ${TERMS_FILE}.`);
}

// Only `git -c private.ok=true ...` counts: a value saved in a config file would switch the "ask" terms off for good.
function confirmed() {
  return git(['config', '--show-scope', '--type=bool', '--get', 'private.ok'], { okCodes: [0, 1] }).trim() === 'command\ttrue';
}

function report(hook) {
  const blocked = findings.filter((f) => !f.ask);
  const asks = confirmed() ? [] : findings.filter((f) => f.ask);
  if (!blocked.length && !asks.length) return 0;
  const show = (list) => list.forEach((f) => console.error(`  ${f.where}  [${f.term}]  ${f.text}`));
  console.error(`\nStopped the ${hook === 'pre-push' ? 'push' : 'commit'}: this repo is public.`);
  if (blocked.length) {
    console.error('\nPrivate, take it out:');
    show(blocked);
    if (hook === 'pre-push') console.error('It is in the commits themselves, so a new commit on top will not remove it: those commits have to be rewritten.');
  }
  if (asks.length) {
    console.error('\nCheck that these say nothing about your own applications:');
    show(asks);
    console.error(`If they are fine: git -c private.ok=true ${hook === 'pre-push' ? 'push' : 'commit'} ...`);
  }
  console.error('');
  return 1;
}

const [mode, ...args] = process.argv.slice(2);
try {
  if (mode === 'install') install();
  else if (checks[mode]) {
    checks[mode](loadTerms(), ...args);
    process.exitCode = report(mode);
  } else throw new Error(`usage: node tools/private_check.js install | ${HOOKS.join(' | ')}`);
} catch (e) {
  console.error(`private_check: ${e.message}`);   // any failure blocks: an unchecked push is what this exists to prevent
  process.exitCode = 1;
}
