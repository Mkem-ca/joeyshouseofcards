import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

type Rule = { source: string; headers: { key: string; value: string }[] };

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url));

test('a file that browsers keep for a year gets a new name when it changes, and the page asks for that name', () => {
  const { headers } = JSON.parse(String(read('vercel.json'))) as { headers: Rule[] };
  const kept = headers
    .filter((rule) => rule.headers.some(({ value }) => value.includes('immutable')))
    .map(({ source }) => new RegExp(`^${source}$`));
  const list = (folder: string) =>
    readdirSync(new URL(`../${folder}/`, import.meta.url), { recursive: true, encoding: 'utf8' }).map((name) => name.replaceAll('\\', '/'));
  const files = list('public')
    .filter((name) => /[^/]\.\w+$/.test(name) && kept.some((rule) => rule.test(`/${name}`)))
    .sort();
  assert.deepEqual(
    Object.fromEntries(files.map((name) => [name, createHash('sha256').update(read(`public/${name}`)).digest('hex')])),
    JSON.parse(String(read('tests/recorded/kept-for-a-year.json'))),
    'Give a changed file a new name, and put that name with its checksum into tests/recorded/kept-for-a-year.json',
  );
  const code = list('src')
    .filter((name) => /\.(astro|css|ts)$/.test(name))
    .map((name) => String(read(`src/${name}`)))
    .join('\n');
  assert.deepEqual(files.filter((name) => !code.includes(name)), [], 'Nothing in src/ asks for these files. It may still use an old name');
});

test('Vercel gets every file the site is made of', () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const git = (args: string[], input = '') => spawnSync('git', args, { cwd: root, input, encoding: 'utf8' }).stdout;
  const files = git(['ls-files', '-co', '--exclude-standard', 'src', 'public', 'tests/recorded']);
  assert.match(files, /^src\/scripts\/house\.ts$/m);
  assert.equal(git(['-c', `core.excludesFile=${root}.vercelignore`, 'check-ignore', '--no-index', '--stdin'], files), '');
});
