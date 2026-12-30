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
  constructor(container, { onChange, onRun } = {}) {
    this.container = container;
    this.onChange = onChange || (() => {});
    this.onRun = onRun || (() => {});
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

    this.textarea.addEventListener('scroll', () => {
      this.highlightPre.scrollTop = this.textarea.scrollTop;
      this.highlightPre.scrollLeft = this.textarea.scrollLeft;
      this.gutter.scrollTop = this.textarea.scrollTop;
    });

    this.textarea.addEventListener('keydown', (e) => this._handleKeyDown(e));
    this.render();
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
// Code-Puzzle (Parsons) — clic, glisser-déposer et boutons d'indentation
// =========================================================================

function shuffleDeterministic(items, seedStr) {
  const arr = items.map((x) => ({ ...x }));
  let seed = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) % 999983;
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  // Ensure it's not accidentally already in solved order
  const sameOrder = arr.every((item, idx) => item.targetOrder === idx);
  if (sameOrder && arr.length > 1) {
    const first = arr[0];
    arr[0] = arr[1];
    arr[1] = first;
  }
  return arr;
}

export class PuzzleBuilder {
  constructor(container, quest, { onChange } = {}) {
    this.container = container;
    this.quest = quest;
    this.onChange = onChange || (() => {});
    this.dragSourceIdx = null;

    this.pool = shuffleDeterministic(quest.puzzleLines || [], quest.id);
    this.assembled = []; // [{ id, text, indent }]

    this.render();
  }

  getCode() {
    return this.assembled
      .map((line) => `${'    '.repeat(line.indent)}${line.text}`)
      .join('\n');
  }

  reset() {
    this.pool = shuffleDeterministic(this.quest.puzzleLines || [], this.quest.id);
    this.assembled = [];
    this.render();
    this.onChange(this.getCode());
  }

  fillSolution() {
    this.pool = [];
    this.assembled = [...(this.quest.puzzleLines || [])]
      .sort((a, b) => a.targetOrder - b.targetOrder)
      .map((l) => ({ id: l.id, text: l.text, indent: l.targetIndent }));
    this.render();
    this.onChange(this.getCode());
  }

  _addFromPool(id) {
    const idx = this.pool.findIndex((p) => p.id === id);
    if (idx === -1) return;
    const [item] = this.pool.splice(idx, 1);
    // Smart default indent: one level deeper if previous line ends with ":"
    const prev = this.assembled[this.assembled.length - 1];
    const defaultIndent = prev
      ? prev.text.trimEnd().endsWith(':')
        ? Math.min(3, prev.indent + 1)
        : prev.indent
      : 0;
    this.assembled.push({ id: item.id, text: item.text, indent: defaultIndent });
    this.render();
    this.onChange(this.getCode());
  }

  _removeFromAssembled(idx) {
    const [item] = this.assembled.splice(idx, 1);
    if (!item) return;
    const orig = (this.quest.puzzleLines || []).find((l) => l.id === item.id);
    if (orig) this.pool.push({ ...orig });
    this.render();
    this.onChange(this.getCode());
  }

  _move(idx, delta) {
    const target = idx + delta;
    if (target < 0 || target >= this.assembled.length) return;
    const tmp = this.assembled[idx];
    this.assembled[idx] = this.assembled[target];
    this.assembled[target] = tmp;
    this.render();
    this.onChange(this.getCode());
  }

  _indent(idx, delta) {
    const item = this.assembled[idx];
    if (!item) return;
    item.indent = Math.max(0, Math.min(4, item.indent + delta));
    this.render();
    this.onChange(this.getCode());
  }

  render() {
    const poolHtml = this.pool.length
      ? this.pool
          .map(
            (item) => `
          <button type="button" class="puzzle-chip" data-pool-id="${item.id}" title="Clique pour ajouter au programme">
            <code>${highlightPythonLine(item.text)}</code>
            <span class="chip-plus">+</span>
          </button>`
          )
          .join('')
      : `<div class="puzzle-empty">Toutes les lignes sont placées ! Ajuste l'ordre et l'indentation si besoin.</div>`;

    const assembledHtml = this.assembled.length
      ? this.assembled
          .map(
            (item, idx) => `
          <div class="puzzle-row" draggable="true" data-row-idx="${idx}">
            <span class="puzzle-ln">${idx + 1}</span>
            <div class="puzzle-code" style="padding-left: ${item.indent * 22 + 8}px;">
              <code>${highlightPythonLine(item.text)}</code>
            </div>
            <div class="puzzle-controls">
              <button type="button" class="pbtn" data-act="dedent" data-idx="${idx}" title="Désindenter (4 espaces)">←</button>
              <button type="button" class="pbtn" data-act="indent" data-idx="${idx}" title="Indenter (4 espaces)">→</button>
              <button type="button" class="pbtn" data-act="up" data-idx="${idx}" title="Monter">↑</button>
              <button type="button" class="pbtn" data-act="down" data-idx="${idx}" title="Descendre">↓</button>
              <button type="button" class="pbtn pbtn-del" data-act="remove" data-idx="${idx}" title="Retirer">×</button>
            </div>
          </div>`
          )
          .join('')
      : `<div class="puzzle-empty">Clique sur les blocs à gauche pour assembler ton programme Python ici.</div>`;

    this.container.innerHTML = `
      <div class="puzzle-layout">
        <div class="puzzle-col">
          <div class="puzzle-col-title">Blocs disponibles (${this.pool.length})</div>
          <div class="puzzle-pool">${poolHtml}</div>
        </div>
        <div class="puzzle-col puzzle-col-main">
          <div class="puzzle-col-title">Ton programme assemblé (glisse ou utilise ↑ ↓ ← →)</div>
          <div class="puzzle-assembled">${assembledHtml}</div>
        </div>
      </div>
    `;

    this.container.querySelectorAll('[data-pool-id]').forEach((btn) => {
      btn.addEventListener('click', () => this._addFromPool(btn.dataset.poolId));
    });

    this.container.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        const act = btn.dataset.act;
        if (act === 'dedent') this._indent(idx, -1);
        else if (act === 'indent') this._indent(idx, 1);
        else if (act === 'up') this._move(idx, -1);
        else if (act === 'down') this._move(idx, 1);
        else if (act === 'remove') this._removeFromAssembled(idx);
      });
    });

    this.container.querySelectorAll('.puzzle-row').forEach((row) => {
      row.addEventListener('dragstart', (e) => {
        this.dragSourceIdx = Number(row.dataset.rowIdx);
        row.classList.add('is-dragging');
        e.dataTransfer.effectAllowed = 'move';
      });
      row.addEventListener('dragend', () => {
        row.classList.remove('is-dragging');
        this.dragSourceIdx = null;
      });
      row.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      });
      row.addEventListener('drop', (e) => {
        e.preventDefault();
        const targetIdx = Number(row.dataset.rowIdx);
        if (this.dragSourceIdx === null || this.dragSourceIdx === targetIdx) return;
        const [moved] = this.assembled.splice(this.dragSourceIdx, 1);
        this.assembled.splice(targetIdx, 0, moved);
        this.dragSourceIdx = null;
        this.render();
        this.onChange(this.getCode());
      });
    });
  }
}
