// Scaffold a solution file from the template.
//
// Usage:   node tools/new.js <lc#> <slug> [--py | --js]
// Examples:
//   node tools/new.js 1 two-sum          -> solutions/0001-two-sum.js   (or .py if config.json says "language": "py")
//   node tools/new.js 1 two-sum --py     -> solutions/0001-two-sum.py
//
// Default language comes from tools/config.json ("language": "js" or "py"); a flag overrides it.
// Re-solving for review? It creates 0001-two-sum.r2.js / .r2.py, .r3 ... so you always
// start from a blank file and never just re-read your old answer.
const fs = require('fs');
const path = require('path');
const { ROOT } = require('./csv');

const args = process.argv.slice(2);
const flags = args.filter((a) => a.startsWith('--'));
const [lc, slug] = args.filter((a) => !a.startsWith('--'));
if (!lc || !slug) { console.error('Usage: node tools/new.js <lc#> <slug> [--py | --js]'); process.exit(1); }

const config = require('./csv').readConfig();
const lang = flags.includes('--py') ? 'py' : flags.includes('--js') ? 'js' : (config.language === 'py' ? 'py' : 'js');

const dir = path.join(ROOT, 'solutions');
fs.mkdirSync(dir, { recursive: true });
const base = `${String(lc).padStart(4, '0')}-${slug}`;
let file = path.join(dir, `${base}.${lang}`);
for (let n = 2; fs.existsSync(file); n++) file = path.join(dir, `${base}.r${n}.${lang}`);

const tpl = fs.readFileSync(path.join(ROOT, 'solutions', `_template.${lang}`), 'utf8')
  .replace('{{LC}}', lc)
  .replace('{{SLUG}}', slug)
  .replace('{{URL}}', `https://leetcode.com/problems/${slug}/`);
fs.writeFileSync(file, tpl);
const rel = path.relative(ROOT, file);
console.log('created ' + rel);
console.log(`start your timer now. run it with: ${lang === 'py' ? 'python' : 'node'} ${rel}`);
