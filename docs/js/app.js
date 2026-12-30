import {
  BAC_WORLD,
  BADGES,
  DIAGNOSTIC_QUESTIONS,
  GRIMOIRE_SECTIONS,
  QUESTS,
  TYPE_LABELS,
  WORLDS,
  getNextQuest,
  getQuestById,
  getWorldQuests,
} from './quests.js';
import { GameStorage } from './storage.js';
import { PythonRunner } from './python-runner.js';
import { translatePythonError } from './error-translator.js';
import { PuzzleBuilder, PythonEditor } from './editor.js';
import { GameStage } from './game-stage.js';
import { SoundEffects } from './sound.js';

const storage = new GameStorage();
const runner = new PythonRunner();
const sound = new SoundEffects(() => storage.state.soundEnabled);

let stage = null;
let currentQuest = null;
let editorInstance = null;
let puzzleInstance = null;
let hintsShown = 0;
let usedSolution = false;
let isRunning = false;

// Bac timer state
let bacTimerSeconds = 600;
let bacTimerId = null;

// Diagnostic state
let diagIndex = 0;
let diagAnswers = [];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatInlineCode(str) {
  return escapeHtml(str)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function renderStars(count) {
  const filled = '★'.repeat(Math.max(0, Math.min(3, count)));
  const empty = '☆'.repeat(Math.max(0, 3 - count));
  return filled + empty;
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

// ==================== HUD & NAVIGATION ====================
function updateHud() {
  const lvl = storage.computeLevel();
  const sum = storage.getSummary();

  document.getElementById('hud-rank').textContent = lvl.rank;
  document.getElementById('hud-level').textContent = String(lvl.level);
  document.getElementById('hud-xp').textContent = String(lvl.xp);
  document.getElementById('hud-xp-fill').style.width = `${lvl.pct}%`;
  document.getElementById('hud-streak').textContent = String(sum.streak);
  document.getElementById('btn-toggle-sound').textContent = storage.state.soundEnabled ? '🔊' : '🔇';

  document.getElementById('map-stat-done').textContent = `${sum.completedCount} / ${sum.totalQuests}`;
  document.getElementById('map-stat-stars').textContent = `${sum.totalStars} / ${sum.maxStars}`;
  document.getElementById('map-stat-bac').textContent = `${sum.bacCount} / ${sum.bacTotal}`;
}

function showView(name) {
  document.querySelectorAll('.view').forEach((v) => v.classList.add('hidden'));
  document.getElementById(`view-${name}`).classList.remove('hidden');

  document.querySelectorAll('.nav-btn[data-nav]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.nav === name);
  });

  if (name === 'map') renderWorldsMap();
  if (name === 'bac') renderBacArena();
  if (name === 'quest' && stage) {
    setTimeout(() => stage.resize(), 40);
  }
}

function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

// ==================== WORLD MAP ====================
function renderWorldsMap() {
  updateHud();
  const sum = storage.getSummary();
  const diag = storage.state.diagnostic;
  const callout = document.getElementById('diagnostic-callout');

  if (diag && diag.recommendedWorldId) {
    const recWorld = WORLDS.find((w) => w.id === diag.recommendedWorldId);
    callout.classList.remove('hidden');
    callout.innerHTML = `
      <div>
        <strong>Conseil du diagnostic (${diag.score}/5) :</strong>
        on te recommande de démarrer par <strong>Monde ${recWorld.number} — ${escapeHtml(recWorld.name)}</strong> (${escapeHtml(recWorld.chapter)}).
      </div>
      <button type="button" class="btn btn-secondary btn-sm" id="btn-go-rec-world">Y aller</button>
    `;
    document.getElementById('btn-go-rec-world').addEventListener('click', () => {
      const first = getWorldQuests(recWorld.id)[0];
      if (first) openQuest(first.id);
    });
  } else {
    callout.classList.add('hidden');
  }

  const grid = document.getElementById('worlds-grid');
  grid.innerHTML = WORLDS.map((world) => {
    const stats = sum.worldStats[world.id];
    const quests = getWorldQuests(world.id);
    const isRec = diag?.recommendedWorldId === world.id;

    const rowsHtml = quests
      .map((q) => {
        const comp = storage.state.completed[q.id];
        const stars = comp ? renderStars(comp.stars) : `+${q.xp} XP`;
        return `
          <button type="button" class="quest-row ${comp ? 'is-done' : ''}" data-open-quest="${q.id}">
            <span class="quest-row-left">
              <span class="type-pill type-${q.type}">${TYPE_LABELS[q.type]}</span>
              <span class="quest-row-title">${escapeHtml(q.title)}</span>
            </span>
            <span class="quest-row-right">${stars}</span>
          </button>
        `;
      })
      .join('');

    return `
      <article class="world-card ${isRec ? 'is-recommended' : ''}">
        <div class="world-header">
          <div>
            <div class="world-kicker">Monde ${world.number} • ${escapeHtml(world.chapter)}</div>
            <h3>${escapeHtml(world.name)}</h3>
            <div class="world-chapter">${escapeHtml(world.subtitle)}</div>
          </div>
          <div class="world-pct">${stats.done}/${stats.total}</div>
        </div>
        <p class="world-desc">${escapeHtml(world.description)}</p>
        <div class="progress-bar"><div style="width:${stats.pct}%;"></div></div>
        <div class="quest-list">${rowsHtml}</div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('[data-open-quest]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.click();
      openQuest(btn.dataset.openQuest);
    });
  });
}

// ==================== BAC ARENA ====================
function renderBacArena() {
  updateHud();
  const sum = storage.getSummary();
  const readiness = document.getElementById('bac-readiness');
  const estimatedPts = Math.round(((sum.bacCount / sum.bacTotal) * 8) * 10) / 10;

  readiness.innerHTML = `
    <div>
      <strong>Score estimé Épreuve Pratique :</strong>
      <span style="color:var(--amber);font-family:var(--font-mono);font-size:18px;font-weight:700;margin-left:8px;">
        ${estimatedPts} / 8 pts
      </span>
      <span class="muted-note" style="margin-left:10px;">(${sum.bacCount} défi(s) réussi(s) sur ${sum.bacTotal})</span>
    </div>
    <div style="min-width:180px;flex:1;max-width:300px;">
      <div class="progress-bar"><div style="width:${Math.round((sum.bacCount / sum.bacTotal) * 100)}%;"></div></div>
    </div>
  `;

  const grid = document.getElementById('bac-grid');
  const bacQuests = getWorldQuests('bac');
  grid.innerHTML = bacQuests
    .map((q) => {
      const comp = storage.state.completed[q.id];
      return `
        <article class="bac-card ${comp ? 'is-done' : ''}">
          <div class="world-header">
            <span class="type-pill type-bac">${escapeHtml(q.conceptTag)}</span>
            <span class="quest-row-right">${comp ? renderStars(comp.stars) : `+${q.xp} XP`}</span>
          </div>
          <h3>${escapeHtml(q.title)}</h3>
          <p>${formatInlineCode(q.objective)}</p>
          <button type="button" class="btn ${comp ? 'btn-secondary' : 'btn-primary'} btn-sm" data-open-quest="${q.id}">
            ${comp ? 'Refaire le défi' : 'Lancer le défi'}
          </button>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-open-quest]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.click();
      openQuest(btn.dataset.openQuest);
    });
  });
}

function updateBacTimerDisplay() {
  const m = Math.floor(bacTimerSeconds / 60);
  const s = bacTimerSeconds % 60;
  document.getElementById('bac-timer-display').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function toggleBacTimer() {
  const btn = document.getElementById('btn-bac-timer-toggle');
  if (bacTimerId) {
    clearInterval(bacTimerId);
    bacTimerId = null;
    btn.textContent = 'Reprendre le chrono';
  } else {
    bacTimerId = setInterval(() => {
      if (bacTimerSeconds > 0) {
        bacTimerSeconds -= 1;
        updateBacTimerDisplay();
      } else {
        clearInterval(bacTimerId);
        bacTimerId = null;
        btn.textContent = 'Chrono terminé';
        showToast('Temps écoulé ! Fais le point ou relance un sprint.');
      }
    }, 1000);
    btn.textContent = 'Pause';
  }
}

// ==================== QUEST VIEW ====================
function getActiveCode() {
  if (!currentQuest) return '';
  if (currentQuest.type === 'puzzle' && puzzleInstance) return puzzleInstance.getCode();
  if (editorInstance) return editorInstance.getValue();
  return '';
}

function openQuest(questId) {
  const quest = getQuestById(questId);
  if (!quest) return;
  currentQuest = quest;
  hintsShown = 0;
  usedSolution = false;

  const world = quest.worldId === 'bac' ? BAC_WORLD : WORLDS.find((w) => w.id === quest.worldId);
  const comp = storage.state.completed[quest.id];

  document.getElementById('quest-world-name').textContent = world ? world.name : 'PyQuest';
  document.getElementById('quest-type-badge').textContent = TYPE_LABELS[quest.type] || quest.type;
  document.getElementById('quest-concept-tag').textContent = quest.conceptTag;
  document.getElementById('quest-xp-reward').textContent = `+${quest.xp} XP`;
  document.getElementById('quest-stars-display').textContent = renderStars(comp ? comp.stars : 0);
  document.getElementById('quest-title').textContent = quest.title;
  document.getElementById('quest-story').innerHTML = formatInlineCode(quest.story);
  document.getElementById('quest-objective').innerHTML = formatInlineCode(quest.objective);

  // Reset feedback panels
  document.getElementById('error-panel').classList.add('hidden');
  document.getElementById('victory-banner').classList.add('hidden');
  document.getElementById('hint-panel').classList.add('hidden');
  document.getElementById('hint-list').innerHTML = '';
  document.getElementById('hint-counter').textContent = `0/${quest.hints.length}`;
  document.getElementById('btn-next-hint').disabled = false;
  document.getElementById('engine-status').textContent = 'Prêt';
  document.getElementById('console-output').textContent = '(aucun affichage)';
  document.getElementById('test-results-list').innerHTML =
    '<p class="muted-note">Clique sur <strong>Exécuter &amp; Tester</strong> pour lancer ton vrai code Python.</p>';

  // Mount puzzle or editor
  const mount = document.getElementById('editor-mount');
  editorInstance = null;
  puzzleInstance = null;

  if (quest.type === 'puzzle') {
    document.getElementById('editor-mode-label').textContent = 'Mode Code-Puzzle (glisse ou clique les blocs)';
    puzzleInstance = new PuzzleBuilder(mount, quest, {
      onChange: (code) => storage.saveDraft(quest.id, code),
    });
  } else {
    document.getElementById('editor-mode-label').textContent = `${quest.id}.py`;
    editorInstance = new PythonEditor(mount, {
      onChange: (code) => storage.saveDraft(quest.id, code),
      onRun: () => runCurrentQuest(),
    });
    const draft = storage.getDraft(quest.id);
    editorInstance.setValue(draft !== null ? draft : quest.starterCode);
  }

  // Update next button label
  const next = getNextQuest(quest.id);
  document.getElementById('btn-next-quest').textContent = next ? `Quête suivante : ${next.title} →` : 'Retour à la carte';

  showView('quest');
  if (!stage) {
    stage = new GameStage(document.getElementById('rpg-canvas'));
  }
  stage.setPreset(quest.stagePreset);

  // Warm up Python engine in background
  runner.warmup();
}

async function runCurrentQuest() {
  if (!currentQuest || isRunning) return;
  const code = getActiveCode();

  if (!code.trim()) {
    sound.error();
    showErrorPanel({
      title: 'Aucun code à exécuter',
      explanation:
        currentQuest.type === 'puzzle'
          ? 'Ajoute d’abord les blocs Python à droite en cliquant sur ceux de gauche.'
          : 'Écris ou complète le code Python avant de lancer les tests.',
      tip: 'Pas de panique : tu peux toujours demander un premier indice !',
      raw: '',
    });
    return;
  }

  isRunning = true;
  const runBtn = document.getElementById('btn-run-code');
  const statusEl = document.getElementById('engine-status');
  runBtn.disabled = true;
  runBtn.textContent = 'Exécution...';
  statusEl.textContent = 'Exécution Python...';
  document.getElementById('error-panel').classList.add('hidden');
  document.getElementById('victory-banner').classList.add('hidden');
  if (editorInstance) editorInstance.setErrorLine(null);
  if (stage) stage.setStatus('running');

  const result = await runner.run(code, currentQuest.testCode);

  isRunning = false;
  runBtn.disabled = false;
  runBtn.textContent = '▶ Exécuter & Tester';

  // Console stdout
  document.getElementById('console-output').textContent = result.stdout ? result.stdout : '(aucun affichage)';

  // Render test results
  const listEl = document.getElementById('test-results-list');
  if (result.testResults && result.testResults.length > 0) {
    listEl.innerHTML = result.testResults
      .map(
        (t) => `
      <div class="test-item ${t.passed ? 'is-pass' : 'is-fail'}">
        <span class="test-icon">${t.passed ? '✓' : '✗'}</span>
        <div>
          <strong>${escapeHtml(t.name)}</strong>
          ${!t.passed && t.detail ? `<span class="test-detail">${escapeHtml(t.detail)}</span>` : ''}
        </div>
      </div>`
      )
      .join('');
  } else if (!result.error) {
    listEl.innerHTML = '<p class="muted-note">Exécution terminée.</p>';
  } else {
    listEl.innerHTML = '<p class="muted-note">Les tests ont été interrompus à cause de l’erreur ci-dessus.</p>';
  }

  if (result.error) {
    const translated = translatePythonError(result.error);
    showErrorPanel(translated);
    if (editorInstance && translated.lineno) {
      editorInstance.setErrorLine(translated.lineno);
    }
    statusEl.textContent = 'Erreur détectée';
    if (stage) stage.setStatus('error');
    sound.error();
    return;
  }

  if (result.ok) {
    statusEl.textContent = 'Tous les tests réussis';
    if (stage) stage.setStatus('success');
    sound.victory();

    const outcome = storage.recordCompletion(currentQuest, { hintsUsed: hintsShown, usedSolution });
    updateHud();
    document.getElementById('quest-stars-display').textContent = renderStars(
      storage.state.completed[currentQuest.id]?.stars || outcome.stars
    );

    const banner = document.getElementById('victory-banner');
    document.getElementById('victory-stars').textContent = renderStars(outcome.stars);
    document.getElementById('victory-title').textContent = outcome.isFirst
      ? 'Quête réussie !'
      : 'Quête revalidée !';
    document.getElementById('victory-explanation').innerHTML = formatInlineCode(currentQuest.explanation);

    const rewards = [];
    if (outcome.xpGained > 0) rewards.push(`<span class="reward-chip">+${outcome.xpGained} XP</span>`);
    else rewards.push('<span class="reward-chip">Déjà validée</span>');
    outcome.newBadges.forEach((b) => {
      rewards.push(`<span class="reward-chip">Badge : ${escapeHtml(b.name)}</span>`);
      showToast(`Nouveau badge débloqué : ${b.name} !`);
    });
    document.getElementById('victory-rewards').innerHTML = rewards.join('');
    banner.classList.remove('hidden');
  } else {
    statusEl.textContent = 'Presque ! Vérifie les tests en rouge';
    if (stage) stage.setStatus('error');
    sound.error();
  }
}

function showErrorPanel(translated) {
  const panel = document.getElementById('error-panel');
  panel.innerHTML = `
    <div class="error-title">${escapeHtml(translated.title)}</div>
    <p class="error-desc">${formatInlineCode(translated.explanation)}</p>
    ${translated.tip ? `<p class="error-tip">${formatInlineCode(translated.tip)}</p>` : ''}
    ${translated.raw ? `<pre class="error-raw">${escapeHtml(translated.raw)}</pre>` : ''}
  `;
  panel.classList.remove('hidden');
}

function revealNextHint() {
  if (!currentQuest || hintsShown >= currentQuest.hints.length) return;
  sound.click();
  const hint = currentQuest.hints[hintsShown];
  hintsShown += 1;
  document.getElementById('hint-panel').classList.remove('hidden');
  const li = document.createElement('li');
  li.innerHTML = formatInlineCode(hint);
  document.getElementById('hint-list').appendChild(li);
  document.getElementById('hint-counter').textContent = `${hintsShown}/${currentQuest.hints.length}`;
  if (hintsShown >= currentQuest.hints.length) {
    document.getElementById('btn-next-hint').disabled = true;
  }
}

function showSolution() {
  if (!currentQuest) return;
  sound.click();
  usedSolution = true;
  if (currentQuest.type === 'puzzle' && puzzleInstance) {
    puzzleInstance.fillSolution();
  } else if (editorInstance) {
    editorInstance.setValue(currentQuest.solution);
    storage.saveDraft(currentQuest.id, currentQuest.solution);
  }
  showToast('Solution affichée — lance les tests pour voir comment elle fonctionne !');
}

function resetCode() {
  if (!currentQuest) return;
  sound.click();
  storage.clearDraft(currentQuest.id);
  if (currentQuest.type === 'puzzle' && puzzleInstance) {
    puzzleInstance.reset();
  } else if (editorInstance) {
    editorInstance.setValue(currentQuest.starterCode);
  }
  document.getElementById('error-panel').classList.add('hidden');
  document.getElementById('victory-banner').classList.add('hidden');
}

// ==================== DIAGNOSTIC ====================
function startDiagnostic() {
  diagIndex = 0;
  diagAnswers = [];
  renderDiagnosticStep();
  openModal('modal-diagnostic');
}

function renderDiagnosticStep() {
  const body = document.getElementById('diagnostic-body');
  if (diagIndex >= DIAGNOSTIC_QUESTIONS.length) {
    const score = diagAnswers.filter((a) => a.correct).length;
    const firstWrong = diagAnswers.find((a) => !a.correct);
    const recommendedWorldId = firstWrong ? firstWrong.worldId : 'm6';
    const recWorld = WORLDS.find((w) => w.id === recommendedWorldId);

    storage.saveDiagnostic(score, recommendedWorldId);
    renderWorldsMap();

    body.innerHTML = `
      <h3 style="margin-top:0;">Score : ${score} / ${DIAGNOSTIC_QUESTIONS.length}</h3>
      <p style="color:var(--text-muted);">
        Pour progresser vite sans te décourager, on te conseille de commencer par le
        <strong>Monde ${recWorld.number} — ${escapeHtml(recWorld.name)}</strong> (${escapeHtml(recWorld.chapter)}).
      </p>
      <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" id="btn-diag-launch">
          Démarrer le Monde ${recWorld.number}
        </button>
        <button type="button" class="btn btn-secondary" data-close-modal="modal-diagnostic">
          Voir toute la carte
        </button>
      </div>
    `;
    document.getElementById('btn-diag-launch').addEventListener('click', () => {
      closeModal('modal-diagnostic');
      const q = getWorldQuests(recommendedWorldId)[0];
      if (q) openQuest(q.id);
    });
    body.querySelectorAll('[data-close-modal]').forEach((b) =>
      b.addEventListener('click', () => closeModal(b.dataset.closeModal))
    );
    return;
  }

  const q = DIAGNOSTIC_QUESTIONS[diagIndex];
  const parts = q.prompt.split('```python\n');
  const textPart = parts[0].trim();
  const codePart = parts[1] ? parts[1].replace('```', '').trim() : null;

  body.innerHTML = `
    <div style="font-family:var(--font-mono);font-size:12px;color:var(--amber);margin-bottom:8px;">
      Question ${diagIndex + 1} / ${DIAGNOSTIC_QUESTIONS.length}
    </div>
    <p class="diag-prompt">${formatInlineCode(textPart)}</p>
    ${codePart ? `<pre class="diag-code">${escapeHtml(codePart)}</pre>` : ''}
    <div class="diag-options">
      ${q.options
        .map(
          (opt, idx) =>
            `<button type="button" class="diag-opt" data-opt-idx="${idx}">${escapeHtml(opt.label)}</button>`
        )
        .join('')}
    </div>
  `;

  body.querySelectorAll('[data-opt-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.click();
      const chosen = q.options[Number(btn.dataset.optIdx)];
      diagAnswers.push({ worldId: q.worldId, correct: chosen.correct });
      diagIndex += 1;
      renderDiagnosticStep();
    });
  });
}

// ==================== GRIMOIRE ====================
function renderGrimoire(filterText = '') {
  const query = filterText.trim().toLowerCase();
  const container = document.getElementById('grimoire-content');

  const html = GRIMOIRE_SECTIONS.map((sec) => {
    const items = sec.items.filter((item) => {
      if (!query) return true;
      return (
        sec.title.toLowerCase().includes(query) ||
        item.label.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query) ||
        item.note.toLowerCase().includes(query)
      );
    });
    if (!items.length) return '';
    return `
      <div class="grimoire-section">
        <h3>${escapeHtml(sec.title)}</h3>
        ${items
          .map(
            (it) => `
          <div class="grimoire-card">
            <strong>${escapeHtml(it.label)}</strong>
            <pre>${escapeHtml(it.code)}</pre>
            <p>${formatInlineCode(it.note)}</p>
          </div>`
          )
          .join('')}
      </div>
    `;
  }).join('');

  container.innerHTML = html || '<p class="muted-note">Aucune fiche ne correspond à ta recherche.</p>';
}

// ==================== PROFILE / BILAN ====================
function renderProfile() {
  const sum = storage.getSummary();
  const lvl = storage.computeLevel();
  const body = document.getElementById('profile-body');

  const masteryHtml = WORLDS.map((w) => {
    const st = sum.worldStats[w.id];
    return `
      <div class="mastery-item">
        <div class="mastery-head">
          <strong>${escapeHtml(w.chapter)}</strong>
          <span>${st.pct}%</span>
        </div>
        <div class="progress-bar"><div style="width:${st.pct}%;"></div></div>
        <small style="color:var(--text-muted);">${st.done} / ${st.total} quêtes</small>
      </div>
    `;
  }).join('');

  const badgesHtml = BADGES.map((b) => {
    const unlocked = storage.state.badges.includes(b.id);
    return `
      <div class="badge-card ${unlocked ? 'is-unlocked' : ''}">
        <strong>${unlocked ? '🏅 ' : '🔒 '}${escapeHtml(b.name)}</strong>
        <small>${escapeHtml(b.desc)}</small>
      </div>
    `;
  }).join('');

  body.innerHTML = `
    <p style="margin-top:0;color:var(--text-muted);">
      Niveau <strong>${lvl.level}</strong> (${escapeHtml(lvl.rank)}) •
      <strong>${lvl.xp} XP</strong> •
      <strong>${sum.completedCount}/${sum.totalQuests}</strong> quêtes •
      <strong>${sum.totalStars}</strong> étoiles •
      Série : <strong>${sum.streak} j</strong>.
      Tout est sauvegardé automatiquement dans ce navigateur.
    </p>
    <h3 style="font-size:14px;color:var(--amber);margin:14px 0 8px;">Maîtrise par chapitre NSI</h3>
    <div class="mastery-grid">${masteryHtml}</div>
    <h3 style="font-size:14px;color:var(--amber);margin:14px 0 8px;">Badges</h3>
    <div class="badges-grid">${badgesHtml}</div>
    <div class="save-actions">
      <button type="button" class="btn btn-secondary btn-sm" id="btn-export-save">Exporter la sauvegarde (.json)</button>
      <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
        Importer une sauvegarde
        <input type="file" id="input-import-save" accept="application/json" style="display:none;" />
      </label>
      <button type="button" class="btn btn-danger btn-sm" id="btn-reset-save">Réinitialiser la progression</button>
    </div>
  `;

  document.getElementById('btn-export-save').addEventListener('click', () => {
    const blob = new Blob([storage.exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pyquest-nsi-sauvegarde.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Sauvegarde exportée !');
  });

  document.getElementById('input-import-save').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        storage.importJson(String(reader.result));
        updateHud();
        renderProfile();
        renderWorldsMap();
        showToast('Sauvegarde restaurée avec succès !');
      } catch (_err) {
        showToast('Fichier de sauvegarde invalide.');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('btn-reset-save').addEventListener('click', () => {
    if (!confirm('Es-tu sûr de vouloir effacer toute ta progression locale ?')) return;
    storage.reset();
    updateHud();
    renderProfile();
    renderWorldsMap();
    showToast('Progression réinitialisée.');
  });
}

// ==================== WIRE EVENTS ====================
function init() {
  document.getElementById('btn-home').addEventListener('click', () => showView('map'));
  document.getElementById('nav-map').addEventListener('click', () => showView('map'));
  document.getElementById('nav-bac').addEventListener('click', () => showView('bac'));
  document.getElementById('btn-back-world').addEventListener('click', () => {
    if (currentQuest?.worldId === 'bac') showView('bac');
    else showView('map');
  });

  document.getElementById('btn-resume-quest').addEventListener('click', () => {
    const next = storage.getRecommendedNextQuest();
    if (next) openQuest(next.id);
  });

  document.getElementById('btn-open-diagnostic').addEventListener('click', startDiagnostic);
  document.getElementById('btn-open-grimoire').addEventListener('click', () => {
    renderGrimoire('');
    openModal('modal-grimoire');
  });
  document.getElementById('btn-open-grimoire-inline').addEventListener('click', () => {
    renderGrimoire('');
    openModal('modal-grimoire');
  });
  document.getElementById('grimoire-search').addEventListener('input', (e) => {
    renderGrimoire(e.target.value);
  });

  document.getElementById('btn-open-profile').addEventListener('click', () => {
    renderProfile();
    openModal('modal-profile');
  });

  document.getElementById('btn-toggle-sound').addEventListener('click', () => {
    storage.setSoundEnabled(!storage.state.soundEnabled);
    updateHud();
    if (storage.state.soundEnabled) sound.click();
  });

  document.getElementById('btn-run-code').addEventListener('click', runCurrentQuest);
  document.getElementById('btn-next-hint').addEventListener('click', revealNextHint);
  document.getElementById('btn-show-solution').addEventListener('click', showSolution);
  document.getElementById('btn-reset-code').addEventListener('click', resetCode);
  document.getElementById('btn-clear-console').addEventListener('click', () => {
    document.getElementById('console-output').textContent = '(aucun affichage)';
  });

  document.getElementById('btn-next-quest').addEventListener('click', () => {
    const next = currentQuest ? getNextQuest(currentQuest.id) : null;
    if (next) openQuest(next.id);
    else showView('map');
  });

  document.getElementById('btn-bac-timer-toggle').addEventListener('click', toggleBacTimer);
  document.getElementById('btn-bac-timer-reset').addEventListener('click', () => {
    if (bacTimerId) {
      clearInterval(bacTimerId);
      bacTimerId = null;
    }
    bacTimerSeconds = 600;
    updateBacTimerDisplay();
    document.getElementById('btn-bac-timer-toggle').textContent = 'Lancer chrono 10 min';
  });

  // Close modals
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.add('hidden');
    });
  });

  updateHud();
  renderWorldsMap();
  updateBacTimerDisplay();
}

init();
