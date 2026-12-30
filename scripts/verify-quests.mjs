import { execFileSync } from 'child_process';
import { QUESTS } from '../docs/js/quests.js';

function runPython(code, testCode, timeoutMs = 5000) {
  const payload = JSON.stringify({ code, testCode });
  const harness = `
import io, json, sys
data = json.loads(sys.stdin.read())
ns = {"__name__": "__main__", "__results__": []}
err = None
real_out = sys.stdout
sys.stdout = io.StringIO()
try:
    exec(compile(data["code"], "<ton_code>", "exec"), ns)
    exec(compile(data["testCode"], "<tests>", "exec"), ns)
except BaseException as e:
    err = f"{type(e).__name__}: {e}"
finally:
    sys.stdout = real_out
results = ns.get("__results__", [])
ok = (err is None) and bool(results) and all(bool(r.get("passed")) for r in results)
print(json.dumps({"ok": ok, "error": err, "results": results}))
`;
  try {
    const stdout = execFileSync('python3', ['-c', harness], {
      input: payload,
      encoding: 'utf8',
      timeout: timeoutMs,
    });
    return JSON.parse(stdout.trim());
  } catch (err) {
    if (err && err.code === 'ETIMEDOUT') {
      return { ok: false, error: 'TimeoutError: infinite loop', results: [] };
    }
    throw err;
  }
}

let failures = 0;
console.log(`Vérification de ${QUESTS.length} quêtes PyQuest NSI...\n`);

for (const q of QUESTS) {
  const sol = runPython(q.solution, q.testCode, 5000);
  if (!sol.ok) {
    failures += 1;
    console.error(`✗ SOLUTION ÉCHOUÉE [${q.id}] ${q.title}`);
    if (sol.error) console.error('  Erreur:', sol.error);
    sol.results.filter((r) => !r.passed).forEach((r) => console.error(`  - ${r.name}: ${r.detail}`));
  } else {
    console.log(`✓ [${q.id}] ${q.title} (${sol.results.length} tests OK)`);
  }

  // Verify puzzle lines reconstruct exact valid solution
  if (q.type === 'puzzle') {
    const built = [...q.puzzleLines]
      .sort((a, b) => a.targetOrder - b.targetOrder)
      .map((l) => `${'    '.repeat(l.targetIndent)}${l.text}`)
      .join('\n');
    const puzRes = runPython(built, q.testCode, 5000);
    if (!puzRes.ok) {
      failures += 1;
      console.error(`✗ PUZZLE INVALIDE [${q.id}] ${q.title}:`, puzRes.error || puzRes.results);
    }
  } else {
    // Starter code for non-puzzle quests should fail initially
    const starter = runPython(q.starterCode, q.testCode, 1000);
    if (starter.ok) {
      failures += 1;
      console.error(`✗ STARTER DÉJÀ VALIDE [${q.id}] ${q.title}`);
    }
  }
}

console.log(`\nBilan : ${failures === 0 ? '100% RÉUSSI' : `${failures} échec(s)`} sur ${QUESTS.length} quêtes.`);
process.exit(failures === 0 ? 0 : 1);
