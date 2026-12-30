import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomInt } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const main = fileURLToPath(new URL('main.ts', import.meta.url));
const examples = fileURLToPath(new URL(
  '../kit/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78-kit/examples/', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'csv-count-'));
const output = join(temp, 'result.out');
const runs = 9;

// Work on one JS string at a time. Skip quoted spans, consuming escaped quotes.
function reference(line) {
  let fields = 1;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === ',') fields++;
    if (line[i] !== '"') continue;
    while ((i = line.indexOf('"', i + 1)) !== -1) {
      if (line[i + 1] !== '"') break;
      i++;
    }
    if (i === -1) break;
  }
  return fields + '\n';
}

function check(name, input, expected, times = 1) {
  const ms = [];
  for (let i = 0; i < times; i++) {
    rmSync(output, { force: true });
    const start = performance.now();
    execFileSync(process.execPath, [main, input, output], { cwd: temp });
    ms.push(performance.now() - start);
    assert(readFileSync(output).equals(expected), name + ' output mismatch');
  }
  ms.sort((a, b) => a - b);
  console.log('PASS', name, times === 1 ? '' : ms[times >> 1].toFixed(2) + ' ms median');
}

function generated(name, lines, times, repeat = 1) {
  const input = join(temp, name + '.in');
  writeFileSync(input, (lines.join('\n') + '\n').repeat(repeat));
  check(name, input, Buffer.from(lines.map(reference).join('').repeat(repeat)), times);
}

let seed = 123456;
function random(limit) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return Math.floor(seed / 2 ** 32 * limit);
}

try {
  console.log('Node', process.version, 'including startup,', runs, 'runs per benchmark');
  const files = readdirSync(join(examples, 'input')).filter(file => file.endsWith('.in')).sort();
  assert(files.length >= 5, 'Missing kit examples');
  for (const file of files) {
    const id = file.slice(0, -3);
    const expected = readFileSync(join(examples, 'reference', id + '.out'));
    check(id, join(examples, 'input', file), expected, id.startsWith('p') ? runs : 1);
  }

  // All 3^10 combinations of the two delimiters and an ordinary character.
  let short = [''];
  for (let i = 0; i < 10; i++) short = short.flatMap(s => [s + '"', s + ',', s + 'a']);
  generated('exhaustive-10', short);

  const alphabet = [...'a,"",," \t\\\0，＂é😺\u2028'];
  const randomLines = Array.from({ length: 10000 }, () =>
    Array.from({ length: random(128) }, () => alphabet[random(alphabet.length)]).join(''));
  generated('edges-and-random', [
    '', '   ', ',,,,', '""', '"""', '""""', '"open,', 'a,b', '""x,y""', '"""a,b"""',
    'say "hi, there", ok', '\ufeffa,\0,\v\f\u0085\u2028\u2029,，、＂“”',
    'a\\",b', "'a,b';\t`x,y`", '"a""b,c",d', ','.repeat(69999), '"'.repeat(69999),
    ...[9, 10, 99, 100, 999, 1000, 9999, 10000].map(n => ','.repeat(n - 1)),
    ...randomLines, '',
  ]);

  // Separate the quotes so every one toggles. The next line must start unquoted.
  const cases = ['"a,b" ,c', 'a"'.repeat(69999), ','.repeat(69999)];
  assert.deepEqual(cases.map(reference), ['2\n', '1\n', '70000\n']);
  generated('quote-and-comma-limits', cases);

  seed = process.env.FUZZ_SEED === undefined ? randomInt(2 ** 32) : Number(process.env.FUZZ_SEED);
  console.log('Replay with FUZZ_SEED=' + seed + ' node bench.mjs');
  const parts = ['', '', ',', ',,', '"', '""', '"a""b,c"', 'a"b', '界', '😺', '，＂', '\ufeff', 'z'];
  const fuzz = Array.from({ length: 1000 }, () =>
    Array.from({ length: 2 + random(48) }, () => parts[random(parts.length)]).join(','));
  fuzz[0] = '\ufeff' + fuzz[0];
  generated('fuzz-1000', fuzz);

  const block = ['a,b,c', '"a,b",c', ','.repeat(22), '"""a""",', 'a"b,c', 'd,,e', ' ', 'x,"y",z']
    .map(line => line.padEnd(23, 'x'));
  generated('12MB-500k', block, runs, 500000 / block.length);
  const worst = ('abcdef,'.repeat(69999) + 'abcdef"'.repeat(69999)).padEnd(1000000, 'a');
  generated('1MB-max-signs', [worst], runs);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
