// For the tests of the exercises themselves: runs each exercise's tests against three versions of its code.
//   starter     what the learner gets
//   reference   starter/ with the files of <solutions>/<name>/reference/ on top
//   wrong-fix   the reference with the files of <solutions>/<name>/wrong-fix/ on top, when that folder exists
// All versions of one language run in one process, in a temp folder that is removed afterwards.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { runTests } = require('./runner');

// Returns { results: { [name]: { [lang]: { [version]: { passed: [titles], failed: { title: message } } } } }, openPorts }.
function runVariants({ dir, solutions, exercises, limitMs }) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'grind-variants-'));
  try {
    const jobs = { js: [], py: [] };
    for (const [name, { languages, parts }] of Object.entries(exercises)) {
      const starter = path.join(dir, name, 'starter');
      const reference = path.join(solutions, name, 'reference');
      const wrongFix = path.join(solutions, name, 'wrong-fix');
      const versions = { starter: [starter], reference: [starter, reference] };
      if (fs.existsSync(wrongFix)) versions['wrong-fix'] = [starter, reference, wrongFix];
      for (const [version, layers] of Object.entries(versions)) {
        const work = path.join(tmp, name, version);
        for (const layer of layers) fs.cpSync(layer, work, { recursive: true });
        for (const lang of languages) {
          const tests = [...new Set(Object.values(parts).flat())].map((file) => path.join(dir, name, 'tests', `${file}.test.${lang}`));
          // an exercise can come with tests of its own, like a real repository
          const own = fs.readdirSync(work).filter((file) => file.endsWith(`.test.${lang}`)).map((file) => path.join(work, file));
          jobs[lang].push({ id: `${name}/${lang}/${version}`, work, files: [...tests, ...own] });
        }
      }
    }

    const results = {};
    let openPorts = 0;
    for (const [lang, list] of Object.entries(jobs)) {
      if (!list.length) continue;
      const reporter = pathToFileURL(path.join(__dirname, 'variants_reporter.js')).href;
      const run = runTests(lang, [], { stdio: 'pipe', input: JSON.stringify(list), reporter, limitMs });
      const lastLine = run.stdout.trim().split('\n').pop();
      const finished = ['passed', 'failed'].includes(run.outcome) && lastLine.startsWith('{');
      if (!finished) throw new Error(`The ${lang} tests did not finish. ${run.message}\n${run.stderr || run.stdout}`);
      for (const [id, result] of Object.entries(JSON.parse(lastLine))) {
        if (id === 'open ports') {
          openPorts = Number(result.failed[id] || 0);
          continue;
        }
        const [name, , version] = id.split('/');
        ((results[name] ??= {})[lang] ??= {})[version] = result;
      }
    }
    return { results, openPorts };
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

module.exports = { runVariants };
