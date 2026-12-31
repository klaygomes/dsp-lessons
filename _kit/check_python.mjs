import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = fileURLToPath(import.meta.url);
const ROOT = resolve(dirname(HERE), '..');
const PYODIDE = join(ROOT, 'site', 'pyodide', JSON.parse(readFileSync(join(ROOT, 'site', 'pyodide', 'version.json'))).version);
const STUB = /def [^\n]*:\s*\.\.\.\s*$|def [^\n]*:\n(\s+"""[\s\S]*?"""\n)?\s+\.\.\.\s*$/m;

function programs(folders) {
  const found = [];
  for (const folder of folders) {
    const text = readFileSync(join(ROOT, folder, '1-prose.md'), 'utf8');
    for (const [i, match] of [...text.matchAll(/^```python\n([\s\S]*?)^```/gm)].entries()) {
      const code = /<<[a-z][a-z0-9-]*\|/.test(match[1]) ? match[1].replace(/<<[a-z][a-z0-9-]*\||>>/g, '') : match[1];
      if (!STUB.test(code)) found.push({ where: `${folder} #${i + 1}`, code });
    }
    const files = join(ROOT, folder, '5-files');
    for (const name of existsSync(files) ? readdirSync(files).filter(n => n.endsWith('.py')).sort() : []) {
      found.push({ where: `${folder} ${name}`, code: readFileSync(join(files, name), 'utf8') });
    }
  }
  return found;
}

const NUMBER = /-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/g;
const same = (a, b) => a.replace(NUMBER, '#') === b.replace(NUMBER, '#')
  && (a.match(NUMBER) || []).every((n, i) => Math.abs(n - b.match(NUMBER)[i]) <= 1e-9 * Math.max(1, Math.abs(n)));

async function part(index, parts, folders) {
  const { loadPyodide } = await import(pathToFileURL(join(PYODIDE, 'pyodide.mjs')));
  const python = await loadPyodide({ indexURL: PYODIDE });
  const report = { same: 0, skipped: [], problems: [] };
  for (const { where, code } of programs(folders).filter((_, i) => i % parts === index)) {
    const desk = mkdtempSync(join(tmpdir(), 'python-'));
    const native = spawnSync('python3', ['-I', '-c', code], { cwd: desk, encoding: 'utf8', timeout: 60000 });
    const sounds = new Map(readdirSync(desk).map(name => [name, readFileSync(join(desk, name))]));
    rmSync(desk, { recursive: true });
    if (native.status !== 0) { report.skipped.push(where); continue; }
    let out = '';
    const decoder = new TextDecoder();
    python.setStdout({ write: buffer => { out += decoder.decode(buffer, { stream: true }); return buffer.length; } });
    try {
      python.runPython('import os, random; random.seed()\nfor f in os.listdir(): os.remove(f)');
      const globals = python.toPy({ __name__: '__main__' });
      python.runPython(code, { globals });
      python.runPython('import sys; sys.stdout.flush()');
      globals.destroy();
      const wrong = [...sounds].filter(([name, bytes]) => !python.FS.analyzePath(name).exists || !bytes.equals(Buffer.from(python.FS.readFile(name)))).map(([name]) => name);
      if (wrong.length) report.problems.push(`${where}: writes a different ${wrong.join(', ')} in the page`);
      else if (same(out, native.stdout)) report.same++;
      else report.problems.push(`${where}: prints differently in the page`);
    } catch (error) {
      report.problems.push(`${where}: fails in the page: ${String(error).trim().split('\n').pop()}`);
    }
  }
  return report;
}

if (process.argv[2] === '--part') {
  const report = await part(Number(process.argv[3]), Number(process.argv[4]), process.argv.slice(5));
  await new Promise(done => process.stdout.write(`\n${JSON.stringify(report)}`, done));
  process.exit(0);
}

const asked = process.argv.slice(2).map(path => path.replace(/\/$/, ''));
const folders = asked.length ? asked : readdirSync(ROOT).filter(name => /^\d\d[ab]?-/.test(name)).sort();
const parts = Math.min(availableParallelism(), 8);
const reports = await Promise.all(Array.from({ length: parts }, (_, i) => new Promise(done => {
  const child = spawn(process.execPath, [HERE, '--part', String(i), String(parts), ...folders]);
  let out = '', err = '';
  child.stdout.on('data', d => { out += d; });
  child.stderr.on('data', d => { err += d; });
  child.on('exit', code => done(code === 0 ? JSON.parse(out.trim().split('\n').pop()) : { same: 0, skipped: [], problems: [`part ${i} stopped: ${err.slice(-300)}`] }));
})));
const alike = reports.reduce((n, r) => n + r.same, 0);
const skipped = reports.flatMap(r => r.skipped);
const problems = reports.flatMap(r => r.problems).sort();
if (skipped.length) console.log(`not compared, they fail or run over a minute in python3: ${skipped.sort().join(', ')}`);
console.log(problems.join('\n') || `${alike} programs print the same in the page as in python3.`);
process.exit(problems.length ? 1 : 0);
