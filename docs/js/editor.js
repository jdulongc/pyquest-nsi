// Éditeur de code Python avec numéros de lignes, coloration légère, indentation Tab
// et composant tactile Code-Puzzle (Parsons) avec glisser-déposer et boutons fléchés.

const PY_KEYWORDS = new Set([
  'def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not',
  'and', 'or', 'is', 'None', 'True', 'False', 'pass', 'break', 'continue',
  'import', 'from', 'as', 'try', 'except', 'finally', 'raise', 'lambda',
]);

const PY_BUILTINS = new Set([
  'print', 'len', 'range', 'max', 'min', 'sum', 'list', 'dict', 'set', 'tuple',
  'int', 'float', 'str', 'bool', 'abs', 'enumerate', 'sorted', 'isinstance',
]);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function highlightPythonLine(line) {
  let out = '';
  let i = 0;
  while (i < line.length) {
    const ch = line[i];

    // Comment
    if (ch === '#') {
      out += `<span class="tok-com">${escapeHtml(line.slice(i))}</span>`;
      break;
    }

    // String
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\' && j + 1 < line.length) {
          j += 2;
          continue;
        }
        if (line[j] === ch) {
          j += 1;
          break;
        }
        j += 1;
      }
      out += `<span class="tok-str">${escapeHtml(line.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    // Number
    if (/\d/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(line[i - 1]))) {
      let j = i;
      while (j < line.length && /[\d.]/.test(line[j])) j += 1;
      out += `<span class="tok-num">${escapeHtml(line.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    // Identifier / keyword / builtin
    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j += 1;
      const word = line.slice(i, j);
      if (PY_KEYWORDS.has(word)) {
        out += `<span class="tok-kw">${escapeHtml(word)}</span>`;
      } else if (PY_BUILTINS.has(word)) {
        out += `<span class="tok-bi">${escapeHtml(word)}</span>`;
      } else if (word === 'self') {
        out += `<span class="tok-self">${escapeHtml(word)}</span>`;
      } else {
        out += escapeHtml(word);
      }
      i = j;
      continue;
    }

    // Blank placeholder ___
    if (line.slice(i, i + 3) === '___') {
      out += `<span class="tok-blank">___</span>`;
      i += 3;
      continue;
    }

    out += escapeHtml(ch);
    i += 1;
  }
  return out;
}

export class PythonEditor {
  constructor(container, { onChange, onRun, onPasteBlocked } = {}) {
    this.container = container;
    this.onChange = onChange || (() => {});
    this.onRun = onRun || (() => {});
    this.onPasteBlocked = onPasteBlocked || (() => {});
    this.errorLine = null;

    this.container.innerHTML = `
      <div class="code-editor">
        <div class="editor-gutter" aria-hidden="true"></div>
        <div class="editor-surface">
          <pre class="editor-highlight" aria-hidden="true"><code></code></pre>
          <textarea
            id="py-code-input"
            class="editor-textarea"
            spellcheck="false"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            aria-label="Éditeur de code Python"
          ></textarea>
        </div>
      </div>
    `;

    this.gutter = this.container.querySelector('.editor-gutter');
    this.highlightCode = this.container.querySelector('.editor-highlight code');
    this.highlightPre = this.container.querySelector('.editor-highlight');
    this.textarea = this.container.querySelector('.editor-textarea');

    this.textarea.addEventListener('input', () => {
      this.errorLine = null;
      this.render();
      this.onChange(this.textarea.value);
    });

    this.textarea.addEventListener('paste', (e) => {
      const text = (e.clipboardData || window.clipboardData)?.getData('text') || '';
      if (text.length > 12 || text.includes('\n') || text.includes('\r')) {
        e.preventDefault();
        this.onPasteBlocked();
      }
    });

    this.textarea.addEventListener('scroll', () => {
      this.highlightPre.scrollTop = this.textarea.scrollTop;
      this.highlightPre.scrollLeft = this.textarea.scrollLeft;
      this.gutter.scrollTop = this.textarea.scrollTop;
    });

    this.textarea.addEventListener('keydown', (e) => this._handleKeyDown(e));
    this.render();
  }

  focus() {
    this.textarea.focus();
  }

  _handleKeyDown(e) {
    const ta = this.textarea;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      this.onRun();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const value = ta.value;

      if (e.shiftKey) {
        const lineStart = value.lastIndexOf('\n', start - 1) + 1;
        if (value.slice(lineStart, lineStart + 4) === '    ') {
          ta.value = value.slice(0, lineStart) + value.slice(lineStart + 4);
          ta.selectionStart = Math.max(lineStart, start - 4);
          ta.selectionEnd = Math.max(lineStart, end - 4);
        }
      } else {
        ta.value = value.slice(0, start) + '    ' + value.slice(end);
        ta.selectionStart = ta.selectionEnd = start + 4;
      }
      this.render();
      this.onChange(ta.value);
      return;
    }

    if (e.key === 'Enter') {
      const start = ta.selectionStart;
      const value = ta.value;
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const currentLine = value.slice(lineStart, start);
      const leadingSpaces = (currentLine.match(/^ */) || [''])[0];
      const extraIndent = currentLine.trimEnd().endsWith(':') ? '    ' : '';
      e.preventDefault();
      const insert = '\n' + leadingSpaces + extraIndent;
      ta.value = value.slice(0, start) + insert + value.slice(ta.selectionEnd);
      ta.selectionStart = ta.selectionEnd = start + insert.length;
      this.render();
      this.onChange(ta.value);
    }
  }

  getValue() {
    return this.textarea.value;
  }

  setValue(value) {
    this.textarea.value = value || '';
    this.errorLine = null;
    this.render();
  }

  setErrorLine(lineno) {
    this.errorLine = lineno || null;
    this.render();
  }

  render() {
    const lines = this.textarea.value.split('\n');
    const gutterHtml = lines
      .map((_, idx) => {
        const ln = idx + 1;
        const cls = ln === this.errorLine ? 'gutter-line is-error' : 'gutter-line';
        return `<div class="${cls}">${ln}</div>`;
      })
      .join('');
    this.gutter.innerHTML = gutterHtml;

    const codeHtml = lines
      .map((line, idx) => {
        const ln = idx + 1;
        const inner = highlightPythonLine(line) || ' ';
        const cls = ln === this.errorLine ? 'code-line is-error' : 'code-line';
        return `<div class="${cls}">${inner}</div>`;
      })
      .join('');
    this.highlightCode.innerHTML = codeHtml;
  }
}

// =========================================================================
// Guide de frappe guidée — non copiable, coche chaque ligne tapée au clavier
// =========================================================================

function normalizeForMatch(line) {
  return String(line || '').replace(/\s+/g, ' ').trim();
}

export class GuidedTypingGuide {
  constructor(container, quest) {
    this.container = container;
    this.lines = [...(quest.guidedLines || [])].sort((a, b) => a.targetOrder - b.targetOrder);
    this.hidden = false;
    this.currentCode = '';
    this.render();
  }

  updateProgress(currentCode) {
    this.currentCode = String(currentCode || '');
    this.render();
  }

  _matchStatuses() {
    const typedLines = this.currentCode
      .split('\n')
      .map((l) => ({
        raw: l,
        trimmed: l.trim(),
        norm: normalizeForMatch(l),
        indent: (l.match(/^ */) || [''])[0].length,
      }))
      .filter((l) => l.trimmed && !l.trimmed.startsWith('#'));

    let searchIdx = 0;
    const statuses = this.lines.map((line) => {
      const targetNorm = normalizeForMatch(line.text);
      const targetIndentSpaces = line.targetIndent * 4;
      for (let i = searchIdx; i < typedLines.length; i += 1) {
        if (typedLines[i].norm === targetNorm && typedLines[i].indent === targetIndentSpaces) {
          searchIdx = i + 1;
          return 'ok';
        }
      }
      return 'pending';
    });

    const firstPending = statuses.indexOf('pending');
    if (firstPending !== -1) statuses[firstPending] = 'current';
    return statuses;
  }

  render() {
    const statuses = this._matchStatuses();
    const matchedCount = statuses.filter((s) => s === 'ok').length;

    const rowsHtml = this.lines
      .map((line, idx) => {
        const status = statuses[idx];
        const indentPad = line.targetIndent * 18;
        const icon = status === 'ok' ? '✓' : status === 'current' ? '▸' : '·';
        const cls =
          status === 'ok'
            ? 'guided-line is-ok'
            : status === 'current'
              ? 'guided-line is-current'
              : 'guided-line';
        const textHtml =
          this.hidden && status !== 'ok'
            ? '<span class="guided-masked">••••••••••••••</span>'
            : `<code>${highlightPythonLine(line.text)}</code>`;
        return `
          <div class="${cls}">
            <span class="guided-icon" aria-hidden="true">${icon}</span>
            <span class="guided-ln">${idx + 1}</span>
            <span class="guided-text" style="padding-left:${indentPad}px;">${textHtml}</span>
          </div>
        `;
      })
      .join('');

    this.container.innerHTML = `
      <div class="guided-box" aria-label="Modèle de frappe guidée">
        <div class="guided-head">
          <div>
            <strong>Modèle à taper au clavier</strong>
            <span class="guided-count">${matchedCount} / ${this.lines.length} lignes tapées</span>
          </div>
          <button type="button" class="btn btn-ghost btn-xs" id="btn-toggle-guided-mask">
            ${this.hidden ? 'Afficher le modèle' : 'Masquer le modèle (mode mémoire)'}
          </button>
        </div>
        <div class="guided-lines">${rowsHtml}</div>
      </div>
    `;

    const toggleBtn = this.container.querySelector('#btn-toggle-guided-mask');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        this.hidden = !this.hidden;
        this.render();
      });
    }
  }
}
