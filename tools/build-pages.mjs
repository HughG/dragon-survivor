// Builds every variant into _site/<name>/ plus an index page.
// Deliberately dependency-free: runs on a bare `node tools/build-pages.mjs`.
import { cpSync, existsSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';

const OUT = '_site';
rmSync(OUT, { recursive: true, force: true });

const names = readdirSync('variants', { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .map((d) => d.name)
  .filter((n) => existsSync(join('variants', n, 'package.json')))
  .sort();

const eslintDigest = [];

for (const name of names) {
  const dir = join('variants', name);
  console.log(`\n=== ${name} ===`);
  execSync('npm ci', { cwd: dir, stdio: 'inherit' });
  execSync('npm run build', { cwd: dir, stdio: 'inherit' });
  cpSync(join(dir, 'dist'), join(OUT, name), { recursive: true });
  eslintDigest.push(name);
}

const links = eslintDigest
  .map((n) => `    <li><a href="./${n}/">${n}</a></li>`)
  .join('\n');

writeFileSync(
  join(OUT, 'index.html'),
  `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Dragons</title>
<body style="font:16px/1.4 system-ui;background:#10171a;color:#e9f2ea;padding:24px">
<h1 style="font-size:20px">Dragons</h1>
<ul>
${links}
</ul>
`,
);

writeFileSync(join(OUT, '.nojekyll'), '');
console.log(`\nbuilt: ${names.join(', ')}`);
