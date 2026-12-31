import { BADGES, DOJO_DRILLS, HERO_RANKS, QUESTS, WORLDS } from './quests.js';

const STORAGE_KEY = 'pyquest_nsi_v1';

function todayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function dayDiff(isoA, isoB) {
  if (!isoA || !isoB) return 999;
  const a = new Date(isoA + 'T00:00:00');
  const b = new Date(isoB + 'T00:00:00');
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function createDefaultState() {
  return {
    version: 1,
    xp: 0,
    streak: 0,
    lastPlayDate: null,
    completed: {}, // { [questId]: { stars, xpAwarded, bestDate, usedSolution, hintsUsed } }
    drafts: {}, // { [questId]: codeString }
    dojoMastered: {}, // { [drillId]: { count, memoryPassed } }
    badges: [],
    diagnostic: null, // { score, recommendedWorldId, date }
    soundEnabled: true,
    heroName: 'Aventurier',
  };
}

export class GameStorage {
  constructor() {
    this.state = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return {
        ...createDefaultState(),
        ...parsed,
        completed: parsed.completed && typeof parsed.completed === 'object' ? parsed.completed : {},
        drafts: parsed.drafts && typeof parsed.drafts === 'object' ? parsed.drafts : {},
        dojoMastered: parsed.dojoMastered && typeof parsed.dojoMastered === 'object' ? parsed.dojoMastered : {},
        badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      };
    } catch (_e) {
      return createDefaultState();
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (_e) {
      // Ignore quota errors gracefully
    }
  }

  reset() {
    this.state = createDefaultState();
    this.save();
  }

  exportJson() {
    return JSON.stringify(this.state, null, 2);
  }

  importJson(raw) {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || typeof parsed.xp !== 'number') {
      throw new Error('Fichier de sauvegarde invalide.');
    }
    this.state = {
      ...createDefaultState(),
      ...parsed,
      completed: parsed.completed && typeof parsed.completed === 'object' ? parsed.completed : {},
      drafts: parsed.drafts && typeof parsed.drafts === 'object' ? parsed.drafts : {},
      dojoMastered: parsed.dojoMastered && typeof parsed.dojoMastered === 'object' ? parsed.dojoMastered : {},
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
    };
    this.save();
    return this.state;
  }

  getDraft(questId) {
    return this.state.drafts[questId] ?? null;
  }

  saveDraft(questId, code) {
    this.state.drafts[questId] = code;
    this.save();
  }

  clearDraft(questId) {
    delete this.state.drafts[questId];
    this.save();
  }

  setSoundEnabled(enabled) {
    this.state.soundEnabled = Boolean(enabled);
    this.save();
  }

  saveDiagnostic(score, recommendedWorldId) {
    this.state.diagnostic = { score, recommendedWorldId, date: todayIso() };
    this.save();
  }

  recordDojoSuccess(drillId, memoryMode = false) {
    const prev = this.state.dojoMastered[drillId] || { count: 0, memoryPassed: false };
    const isFirstMemory = memoryMode && !prev.memoryPassed;
    const xpGained = isFirstMemory ? 15 : 5;

    this.state.xp += xpGained;
    this.state.dojoMastered[drillId] = {
      count: prev.count + 1,
      memoryPassed: prev.memoryPassed || memoryMode,
    };

    const today = todayIso();
    if (this.state.lastPlayDate !== today) {
      const diff = dayDiff(this.state.lastPlayDate, today);
      this.state.streak = diff === 1 ? this.state.streak + 1 : 1;
      this.state.lastPlayDate = today;
    } else if (this.state.streak === 0) {
      this.state.streak = 1;
    }

    this.save();
    return { xpGained, isFirstMemory, entry: this.state.dojoMastered[drillId] };
  }

  computeLevel() {
    const xp = this.state.xp;
    const perLevel = 250;
    const level = Math.floor(xp / perLevel) + 1;
    const intoLevel = xp % perLevel;
    let rank = HERO_RANKS[0].title;
    for (const r of HERO_RANKS) {
      if (level >= r.minLevel) rank = r.title;
    }
    return {
      level,
      xp,
      intoLevel,
      perLevel,
      pct: Math.round((intoLevel / perLevel) * 100),
      rank,
    };
  }

  getSummary() {
    const completedIds = Object.keys(this.state.completed);
    const totalStars = completedIds.reduce((sum, id) => sum + (this.state.completed[id]?.stars || 0), 0);
    const worldDone = {};
    const worldStats = {};
    for (const w of WORLDS) {
      const qs = QUESTS.filter((q) => q.worldId === w.id);
      const done = qs.filter((q) => this.state.completed[q.id]).length;
      worldDone[w.id] = done === qs.length && qs.length > 0;
      worldStats[w.id] = {
        done,
        total: qs.length,
        pct: qs.length ? Math.round((done / qs.length) * 100) : 0,
      };
    }
    const bacQs = QUESTS.filter((q) => q.worldId === 'bac');
    const bacCount = bacQs.filter((q) => this.state.completed[q.id]).length;
    const dojoCount = DOJO_DRILLS.filter((d) => (this.state.dojoMastered[d.id]?.count || 0) > 0).length;

    return {
      completedCount: completedIds.length,
      totalQuests: QUESTS.length,
      totalStars,
      maxStars: QUESTS.length * 3,
      streak: this.state.streak,
      worldDone,
      worldStats,
      bacCount,
      bacTotal: bacQs.length,
      dojoCount,
      dojoTotal: DOJO_DRILLS.length,
    };
  }

  recordCompletion(quest, { hintsUsed = 0, usedSolution = false } = {}) {
    let stars = 3;
    if (usedSolution) stars = 1;
    else if (hintsUsed >= 2) stars = 2;

    const prev = this.state.completed[quest.id];
    const isFirst = !prev;
    let xpGained = 0;

    if (isFirst) {
      xpGained = usedSolution ? Math.round(quest.xp * 0.5) : quest.xp;
      this.state.xp += xpGained;
      this.state.completed[quest.id] = {
        stars,
        xpAwarded: xpGained,
        bestDate: todayIso(),
        usedSolution,
        hintsUsed,
      };
    } else if (stars > prev.stars) {
      xpGained = 20 * (stars - prev.stars);
      this.state.xp += xpGained;
      this.state.completed[quest.id] = {
        ...prev,
        stars,
        xpAwarded: (prev.xpAwarded || 0) + xpGained,
        usedSolution: prev.usedSolution && usedSolution,
      };
    }

    // Update daily streak
    const today = todayIso();
    if (this.state.lastPlayDate !== today) {
      const diff = dayDiff(this.state.lastPlayDate, today);
      if (diff === 1) this.state.streak += 1;
      else this.state.streak = 1;
      this.state.lastPlayDate = today;
    } else if (this.state.streak === 0) {
      this.state.streak = 1;
    }

    // Unlock new badges
    const summary = this.getSummary();
    const newBadges = [];
    for (const badge of BADGES) {
      if (!this.state.badges.includes(badge.id) && badge.check(summary)) {
        this.state.badges.push(badge.id);
        newBadges.push(badge);
      }
    }

    this.save();
    return { isFirst, stars, xpGained, newBadges };
  }

  getRecommendedNextQuest() {
    if (this.state.diagnostic?.recommendedWorldId) {
      const target = QUESTS.find(
        (q) => q.worldId === this.state.diagnostic.recommendedWorldId && !this.state.completed[q.id]
      );
      if (target) return target;
    }
    return QUESTS.find((q) => !this.state.completed[q.id]) || QUESTS[0];
  }
}
