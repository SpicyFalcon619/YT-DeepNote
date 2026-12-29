// Runs every test file, also after one of them has failed, so one run shows everything that is wrong.
import { spawnSync } from 'node:child_process';
const bad = [];
for (const name of ['lines', 'code', 'notes', 'said', 'library', 'recall', 'storm']) {
  console.log(`\n${name}`);
  if (spawnSync(process.execPath, [`tests/${name}.mjs`], { stdio: 'inherit' }).status) bad.push(name);
}
console.log(bad.length ? `\nFailed: ${bad.join(', ')}` : '\nEverything passed.');
process.exitCode = bad.length ? 1 : 0;
