// The code a question opens with, in each language, and the small naming differences between them.
const TYPES = {
  py: { integer: 'int', int: 'int', long: 'int', number: 'int', string: 'str', str: 'str', boolean: 'bool', bool: 'bool', void: 'None', null: 'None', none: 'None' },
  js: { integer: 'number', int: 'number', long: 'number', number: 'number', string: 'string', str: 'string', boolean: 'boolean', bool: 'boolean', void: 'void', null: 'null', none: 'null' },
};
const camel = (s) => String(s).replace(/_+([a-z0-9])/g, (_, c) => c.toUpperCase());
const snake = (s) => String(s).replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();

// "integer[][]", "string | null" -> the language's own type name ("any other text" -> '' : no annotation)
function typeName(lang, t) {
  const parts = String(t || '').toLowerCase().split(/\||\bor\b/).map((x) => x.trim()).filter(Boolean);
  const one = (x) => {
    const m = x.match(/^([a-z]+)((?:\[\])*)$/);
    if (!m || !TYPES[lang][m[1]]) return '';
    let out = TYPES[lang][m[1]];
    for (let i = 0; i < m[2].length / 2; i++) out = lang === 'py' ? `list[${out}]` : `${out}[]`;
    return out;
  };
  const names = parts.map(one);
  return names.length && names.every(Boolean) ? names.join(' | ') : '';
}

// HackerRank writes types in capitals: INTEGER, STRING_ARRAY, 2D_INTEGER_ARRAY
function hrType(t) {
  const m = String(t || '').toLowerCase().match(/^([a-z]+)((?:\[\])*)$/);
  if (!m) return String(t || '').toUpperCase();
  const d = m[2].length / 2;
  const base = { int: 'INTEGER', integer: 'INTEGER', long: 'LONG_INTEGER', string: 'STRING', boolean: 'BOOLEAN' }[m[1]] || m[1].toUpperCase();
  return d === 0 ? base : d === 1 ? `${base}_ARRAY` : `${d}D_${base}_ARRAY`;
}

// method and parameter names: snake_case in Python, camelCase in JavaScript
const nameIn = (lang, n) => (lang === 'js' ? camel(n) : n);
// the same renaming inside prose and code samples of a class question
function renameIn(lang, text, names) {
  if (lang !== 'js') return text;
  let out = String(text);
  for (const n of names) if (n.includes('_')) out = out.replace(new RegExp(`\\b${n}\\b`, 'g'), camel(n));
  return out;
}

function fnStarter(q, lang, style) {
  const names = q.params.map((p) => p.name);
  if (style === 'hackerrank') {
    const doc = [`Complete the '${q.fn}' function below.`, '', `The function is expected to return ${/^[aeiou]/i.test(hrType(q.returns.type)) ? 'an' : 'a'} ${hrType(q.returns.type)}.`,
      q.params.length > 1 ? 'The function accepts following parameters:' : `The function accepts ${hrType(q.params[0].type)} ${names[0]} as parameter.`,
      ...(q.params.length > 1 ? q.params.map((p, i) => ` ${i + 1}. ${hrType(p.type)} ${p.name}`) : [])];
    return lang === 'py' ? `${['', ...doc, ''].map((l) => `# ${l}`.trimEnd()).join('\n')}\n\ndef ${q.fn}(${names.join(', ')}):\n    # Write your code here\n    `
      : `/*\n${doc.map((l) => ` * ${l}`.trimEnd()).join('\n')}\n */\n\nfunction ${q.fn}(${names.join(', ')}) {\n    // Write your code here\n\n}\n`;
  }
  if (style === 'codility') {
    return lang === 'py' ? `# you can write to stdout for debugging purposes, e.g.\n# print("this is a debug message")\n\ndef ${q.fn}(${names.join(', ')}):\n    # Implement your solution here\n    pass\n`
      : `// you can write to stdout for debugging purposes, e.g.\n// console.log('this is a debug message');\n\nfunction ${q.fn}(${names.join(', ')}) {\n    // Implement your solution here\n}\n`;
  }
  if (style === 'coderbyte') {
    return lang === 'py' ? `def ${q.fn}(${names.join(', ')}):\n\n    # code goes here\n    return ${names[0]}\n\n# keep this function call here\nprint(${q.fn}(input()))\n`
      : `function ${q.fn}(${names.join(', ')}) {\n\n    // code goes here\n    return ${names[0]};\n\n}\n\n// keep this function call here\nconsole.log(${q.fn}(readline()));\n`;
  }
  if (lang === 'py') return `def ${q.fn}(${names.join(', ')}):\n    `;
  return `function ${q.fn}(${names.join(', ')}) {\n    \n}\n`;
}

function classStarter(q, lang, upTo) {
  const levels = q.levels.slice(0, upTo);
  if (lang === 'py') {
    const body = levels.map((l) => l.methods.map((m) => {
      const ps = m.params.map((p) => { const t = typeName('py', p.type); return t ? `${p.name}: ${t}` : p.name; });
      const r = typeName('py', m.returns);
      return `    def ${m.name}(${['self', ...ps].join(', ')})${r ? ` -> ${r}` : ''}:\n        # TODO: implement\n        pass`;
    }).join('\n\n')).join('\n\n');
    return `class ${q.fn}:\n\n    def __init__(self):\n        # TODO: implement\n        pass\n\n${body}\n`;
  }
  const body = levels.map((l) => l.methods.map((m) => `    ${camel(m.name)}(${m.params.map((p) => camel(p.name)).join(', ')}) {\n        // TODO: implement\n    }`).join('\n\n')).join('\n\n');
  return `class ${q.fn} {\n    constructor() {\n        // TODO: implement\n    }\n\n${body}\n}\n`;
}

function starter(q, lang, style) {
  if (q.type === 'bugfix') return q.buggy[lang];
  if (q.io === 'class') return classStarter(q, lang, 1);
  if (q.io === 'stdin') {
    return lang === 'py' ? '# Read input from STDIN. Print output to STDOUT\n\n'
      : "// Read input from STDIN. Print output to STDOUT\nconst input = require('fs').readFileSync(0, 'utf8');\n\n";
  }
  return fnStarter(q, lang, style);
}

// Coderbyte's starter code ends with a call that candidates must leave alone. The runner calls the function itself, so that
// one line is taken out before running; its line stays, so the line numbers in errors are right.
function withoutCall(q, lang, style, code) {
  if (style !== 'coderbyte' || q.io !== 'function') return code;
  const call = `${q.fn}[ \\t]*\\([ \\t]*${lang === 'py' ? 'input' : 'readline'}[ \\t]*\\([ \\t]*\\)[ \\t]*\\)[ \\t]*\\)[ \\t]*`;
  return lang === 'py' ? code.replace(new RegExp(`^([ \\t]*)print[ \\t]*\\([ \\t]*${call}(#.*)?$`, 'gm'), '$1pass')
    : code.replace(new RegExp(`^[ \\t]*console\\.log[ \\t]*\\([ \\t]*${call};?[ \\t]*(//.*)?$`, 'gm'), '');
}
// is this still the code the question opened with?
function untouched(q, lang, style, code) {
  const norm = (t) => withoutCall(q, lang, style, String(t || '').replace(/\r\n?/g, '\n')).trim();
  return !norm(code) || norm(code) === norm(starter(q, lang, style));
}

module.exports = { starter, withoutCall, untouched, camel, snake, nameIn, renameIn, typeName, hrType };
