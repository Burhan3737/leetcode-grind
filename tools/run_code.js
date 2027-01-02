// What the tests that run code from the guides share: one Python run, and the same "random" numbers every time.
const { execFileSync, spawnSync } = require('node:child_process');

const PYTHON = (process.platform === 'win32' ? ['python', 'py'] : ['python3', 'python'])
  .find((exe) => spawnSync(exe, ['--version'], { windowsHide: true }).status === 0);
const python = (code, input) => JSON.parse(execFileSync(PYTHON, ['-I', '-X', 'utf8', '-c', code], { input: JSON.stringify(input), encoding: 'utf8', windowsHide: true }));

// the same inputs on every run, so a failure can be repeated
function seeded(seed) {
  return (lo, hi) => {
    seed = (seed * 48271) % 2147483647;
    return lo + (seed % (hi - lo + 1));
  };
}

module.exports = { python, seeded };
