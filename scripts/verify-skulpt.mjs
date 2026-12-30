import fs from 'fs';
import vm from 'vm';
import { QUESTS } from '../docs/js/quests.js';
import { PythonRunner } from '../docs/js/python-runner.js';

// Load real Skulpt 1.2.0 dist files into a minimal browser-like global `window`
globalThis.window = globalThis;
const skulptCore = fs.readFileSync('node_modules/skulpt/dist/skulpt.min.js', 'utf8');
const skulptStdlib = fs.readFileSync('node_modules/skulpt/dist/skulpt-stdlib.js', 'utf8');
vm.runInThisContext(skulptCore, { filename: 'skulpt.min.js' });
vm.runInThisContext(skulptStdlib, { filename: 'skulpt-stdlib.js' });

const runner = new PythonRunner();
let failures = 0;

console.log(`Vérification Skulpt 1.2.0 sur ${QUESTS.length} quêtes...\n`);

for (const q of QUESTS) {
  const res = await runner.run(q.solution, q.testCode, 2500);
  if (!res.ok) {
    failures += 1;
    console.error(`✗ [${q.id}] ${q.title} ÉCHEC Skulpt`);
    if (res.error) console.error('  Erreur:', res.error);
    res.testResults.filter((t) => !t.passed).forEach((t) => console.error(`  - ${t.name}: ${t.detail}`));
  } else {
    console.log(`✓ [${q.id}] ${q.title} (${res.testResults.length} tests Skulpt OK)`);
  }
}

console.log('\nVérification des cas d’erreurs Skulpt...');

const synRes = await runner.run('def calculer_degats(base, critique)\n    return base', '', 2500);
if (synRes.ok || synRes.error?.type !== 'SyntaxError' || synRes.error?.lineno !== 1) {
  failures += 1;
  console.error('✗ SyntaxError check failed:', synRes);
} else {
  console.log(`✓ SyntaxError détectée (ligne ${synRes.error.lineno}): ${synRes.error.message}`);
}

const nameRes = await runner.run('x = inconnu + 1', '', 2500);
if (nameRes.ok || nameRes.error?.type !== 'NameError') {
  failures += 1;
  console.error('✗ NameError check failed:', nameRes);
} else {
  console.log(`✓ NameError détectée (ligne ${nameRes.error.lineno}): ${nameRes.error.message}`);
}

const loopRes = await runner.run('while True:\n    pass', '', 400);
if (loopRes.ok || loopRes.error?.type !== 'TimeoutError') {
  failures += 1;
  console.error('✗ TimeoutError check failed:', loopRes);
} else {
  console.log(`✓ TimeoutError (boucle infinie) détectée proprement : ${loopRes.error.message}`);
}

console.log(`\nBilan Skulpt : ${failures === 0 ? '100% RÉUSSI' : `${failures} échec(s)`} sur ${QUESTS.length} quêtes + 3 cas d'erreur.`);
process.exit(failures === 0 ? 0 : 1);
