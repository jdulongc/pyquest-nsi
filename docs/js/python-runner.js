// Moteur d'exécution Python 3 local via Skulpt avec protection anti-boucle infinie native.
const RUN_TIMEOUT_MS = 2500;

function builtinRead(filename) {
  if (!window.Sk || !window.Sk.builtinFiles || !window.Sk.builtinFiles.files[filename]) {
    throw new Error(`Module introuvable : '${filename}'`);
  }
  return window.Sk.builtinFiles.files[filename];
}

function extractSkulptError(err, userLineCount) {
  const rawType = (err && (err.tp$name || err.name)) || 'Error';
  const type = rawType === 'TimeLimitError' ? 'TimeoutError' : String(rawType);

  let message = '';
  if (err && err.args && Array.isArray(err.args.v) && err.args.v.length > 0 && err.args.v[0] && err.args.v[0].v !== undefined) {
    message = String(err.args.v[0].v);
  } else if (err && typeof err.toString === 'function') {
    message = String(err.toString()).replace(new RegExp(`^${rawType}:\\s*`), '');
  }

  let lineno = null;
  if (err && Array.isArray(err.traceback) && err.traceback.length > 0) {
    // Prefer the last frame pointing inside the user code
    for (let i = err.traceback.length - 1; i >= 0; i -= 1) {
      const ln = err.traceback[i] && err.traceback[i].lineno;
      if (typeof ln === 'number' && ln >= 1 && ln <= userLineCount) {
        lineno = ln;
        break;
      }
    }
    if (lineno === null) {
      const firstLn = err.traceback[0] && err.traceback[0].lineno;
      if (typeof firstLn === 'number' && firstLn >= 1 && firstLn <= userLineCount) {
        lineno = firstLn;
      }
    }
  }

  return {
    type,
    message,
    lineno,
    traceback: err && typeof err.toString === 'function' ? String(err.toString()) : `${type}: ${message}`,
  };
}

export class PythonRunner {
  warmup() {
    return Promise.resolve({ ok: typeof window.Sk !== 'undefined' });
  }

  async run(code, testCode = '', timeoutMs = RUN_TIMEOUT_MS) {
    if (typeof window.Sk === 'undefined') {
      return {
        ok: false,
        stdout: '',
        testResults: [],
        error: {
          type: 'RuntimeError',
          message: 'Le moteur Python est en cours de chargement, réessaie dans un instant.',
          lineno: null,
          traceback: '',
        },
      };
    }

    const Sk = window.Sk;
    let stdout = '';
    const safeCode = String(code ?? '');
    const safeTest = String(testCode ?? '');
    const userLineCount = safeCode.split('\n').length;

    const fullSource =
      safeTest && safeTest.trim()
        ? `${safeCode}\n\n__results__ = []\n${safeTest}\n`
        : `${safeCode}\n\n__results__ = []\n`;

    Sk.configure({
      output: (text) => {
        if (stdout.length < 4000) {
          stdout += String(text);
        }
      },
      read: builtinRead,
      __future__: Sk.python3,
      execLimit: timeoutMs,
      yieldLimit: 80,
    });

    try {
      const mod = await Sk.misceval.asyncToPromise(() =>
        Sk.importMainWithBody('ton_code', false, fullSource, true)
      );

      let testResults = [];
      if (mod && mod.$d && mod.$d.__results__) {
        const raw = Sk.ffi.remapToJs(mod.$d.__results__);
        if (Array.isArray(raw)) {
          testResults = raw
            .filter((r) => r && typeof r === 'object')
            .map((r) => ({
              name: String(r.name ?? 'Test'),
              passed: Boolean(r.passed),
              detail: String(r.detail ?? ''),
            }));
        }
      }

      if (stdout.length > 4000) {
        stdout = stdout.slice(0, 4000) + '\n... (sortie tronquée)';
      }

      const ok = testResults.length > 0 ? testResults.every((t) => t.passed) : true;
      return { ok, stdout, testResults, error: null };
    } catch (err) {
      if (stdout.length > 4000) {
        stdout = stdout.slice(0, 4000) + '\n... (sortie tronquée)';
      }
      return {
        ok: false,
        stdout,
        testResults: [],
        error: extractSkulptError(err, userLineCount),
      };
    }
  }
}
