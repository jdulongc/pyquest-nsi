// Scène RPG animée en Canvas 2D (rendu vectoriel net HiDPI, zéro asset externe manquant).

export class GameStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.preset = { scene: 'village', label: 'En attente...' };
    this.status = 'idle'; // 'idle' | 'running' | 'success' | 'error'
    this.particles = [];
    this.animStart = performance.now();
    this.rafId = null;

    this.resize();
    window.addEventListener('resize', () => this.resize());
    this._loop();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(260, Math.round(rect.width || 420));
    const height = Math.max(150, Math.round(rect.height || 180));
    this.width = width;
    this.height = height;
    this.canvas.width = width * dpr;
    this.canvas.height = height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setPreset(preset) {
    this.preset = preset || { scene: 'village' };
    this.status = 'idle';
    this.particles = [];
    this.animStart = performance.now();
    this.resize();
  }

  setStatus(status) {
    this.status = status;
    this.animStart = performance.now();
    if (status === 'success') {
      this._spawnBurst('#e89b2d', '#2eb872', 24);
    } else if (status === 'error') {
      this._spawnBurst('#e05d52', '#f2a65a', 12);
    }
  }

  _spawnBurst(colorA, colorB, count) {
    const cx = this.width / 2;
    const cy = this.height / 2;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = 1.2 + Math.random() * 2.8;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        life: 1,
        size: 3 + Math.random() * 3,
        color: i % 2 === 0 ? colorA : colorB,
      });
    }
  }

  _loop() {
    this._draw();
    this.rafId = requestAnimationFrame(() => this._loop());
  }

  _drawHero(x, y, scale, bob, color = '#4aa8d8') {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(scale, scale);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 22, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cape
    ctx.fillStyle = '#c84b31';
    ctx.fillRect(-13, -6, 26, 22);

    // Body armor
    ctx.fillStyle = color;
    ctx.fillRect(-10, -8, 20, 22);

    // Belt
    ctx.fillStyle = '#e89b2d';
    ctx.fillRect(-10, 6, 20, 4);

    // Head
    ctx.fillStyle = '#f2d0a9';
    ctx.fillRect(-8, -22, 16, 14);

    // Hair / helm
    ctx.fillStyle = '#334155';
    ctx.fillRect(-9, -24, 18, 6);

    // Eyes
    ctx.fillStyle = '#14181f';
    ctx.fillRect(-4, -16, 3, 3);
    ctx.fillRect(2, -16, 3, 3);

    // Sword
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(11, -18, 4, 24);
    ctx.fillStyle = '#e89b2d';
    ctx.fillRect(8, 2, 10, 3);

    ctx.restore();
  }

  _drawBar(x, y, w, h, ratio, fill, label) {
    const ctx = this.ctx;
    const clamped = Math.max(0, Math.min(1, ratio));
    ctx.fillStyle = '#11151b';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = fill;
    ctx.fillRect(x + 2, y + 2, Math.max(0, (w - 4) * clamped), h - 4);
    ctx.strokeStyle = '#3c4859';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
    if (label) {
      ctx.fillStyle = '#f1ece1';
      ctx.font = '600 10px ui-monospace, monospace';
      ctx.fillText(label, x, y - 5);
    }
  }

  _draw() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const t = (performance.now() - this.animStart) / 1000;
    const bob = Math.sin(performance.now() / 320) * 2.5;

    // Studio charcoal sky gradient with warm horizon
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#161b23');
    bg.addColorStop(1, '#202833');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Ground strip
    ctx.fillStyle = '#12161c';
    ctx.fillRect(0, h - 32, w, 32);
    ctx.fillStyle = '#2d3746';
    ctx.fillRect(0, h - 32, w, 2);

    const scene = this.preset.scene || 'village';

    if (scene === 'village') {
      const hpRatio = this.status === 'success'
        ? Math.min(1, ((this.preset.heroHp || 50) + (this.preset.potion || 40)) / (this.preset.heroMaxHp || 100))
        : (this.preset.heroHp || 55) / (this.preset.heroMaxHp || 100);
      this._drawHero(w * 0.24, h - 54, 1.05, bob, '#2eb872');
      this._drawBar(w * 0.11, 30, 120, 12, hpRatio, '#2eb872', `PV ${Math.round(hpRatio * 100)}/100`);

      if (this.preset.coins) {
        const coins = this.preset.coins;
        coins.forEach((val, idx) => {
          const cx = w * 0.5 + idx * 42;
          const cy = h - 46 - (this.status === 'success' && val === this.preset.best ? 14 : 0);
          ctx.fillStyle = val === this.preset.best ? '#f4b942' : '#c98829';
          ctx.fillRect(cx - 12, cy - 10, 24, 20);
          ctx.fillStyle = '#4a3518';
          ctx.fillRect(cx - 12, cy - 2, 24, 4);
          ctx.fillStyle = '#f1ece1';
          ctx.font = '700 10px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(String(val), cx, cy - 16);
          ctx.textAlign = 'left';
        });
      } else {
        // Potion flask
        const px = w * 0.72;
        const py = h - 48;
        ctx.fillStyle = '#334155';
        ctx.fillRect(px - 6, py - 24, 12, 8);
        ctx.fillStyle = this.status === 'success' ? '#2eb872' : '#e05d52';
        ctx.beginPath();
        ctx.arc(px, py - 8, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(px - 6, py - 14, 4, 7);
      }
    } else if (scene === 'forge') {
      const bars = this.preset.bars || [30, 60, 40, 80, 50];
      const shown = this.status === 'success' && this.preset.sorting ? [...bars].sort((a, b) => a - b) : bars;
      const maxVal = Math.max(...shown, 1);
      const bw = Math.min(34, (w - 80) / shown.length - 8);
      const startX = (w - shown.length * (bw + 8)) / 2;
      shown.forEach((v, idx) => {
        const bh = Math.max(12, (v / maxVal) * (h - 76));
        const x = startX + idx * (bw + 8);
        const y = h - 34 - bh;
        const highlight =
          (this.preset.threshold && v >= this.preset.threshold) ||
          (this.preset.highlight && v === this.preset.highlight) ||
          this.status === 'success';
        ctx.fillStyle = highlight ? '#e89b2d' : '#435369';
        ctx.fillRect(x, y, bw, bh);
        ctx.fillStyle = '#f1ece1';
        ctx.font = '600 10px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(String(v), x + bw / 2, y - 5);
        ctx.textAlign = 'left';
      });
    } else if (scene === 'arena') {
      this._drawHero(w * 0.25, h - 54, 1.05, bob, '#4aa8d8');
      this._drawBar(24, 30, 120, 12, (this.preset.heroHp || 80) / (this.preset.heroMaxHp || 100), '#2eb872', this.preset.heroName || 'Héros');

      const enemyRatio = this.status === 'success' ? 0.1 : (this.preset.enemyHp || 50) / (this.preset.enemyMaxHp || 80);
      this._drawBar(w - 144, 30, 120, 12, enemyRatio, '#e05d52', this.preset.enemyName || 'Boss');

      // Enemy sprite
      ctx.save();
      ctx.translate(w * 0.74, h - 54 - bob);
      ctx.fillStyle = this.status === 'success' ? '#525e6e' : '#b8423a';
      ctx.fillRect(-16, -20, 32, 34);
      ctx.fillStyle = '#f1ece1';
      ctx.fillRect(-9, -11, 5, 5);
      ctx.fillRect(4, -11, 5, 5);
      ctx.restore();

      if (this.status === 'success') {
        ctx.strokeStyle = '#e89b2d';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(w * 0.35, h - 70);
        ctx.lineTo(w * 0.72, h - 42);
        ctx.stroke();
      }
    } else if (scene === 'dungeon') {
      const items = this.preset.items || ['Feu', 'Glace', 'Foudre'];
      if (this.preset.mode === 'queue') {
        items.forEach((lbl, idx) => {
          const x = w * 0.2 + idx * 82 + (this.status === 'success' ? -14 * Math.min(1, t) : 0);
          const y = h / 2 - 14;
          ctx.fillStyle = idx === 0 ? '#2eb872' : '#354152';
          ctx.fillRect(x, y, 68, 30);
          ctx.strokeStyle = '#53647a';
          ctx.strokeRect(x, y, 68, 30);
          ctx.fillStyle = '#f1ece1';
          ctx.font = '600 11px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(lbl, x + 34, y + 19);
          ctx.textAlign = 'left';
        });
        ctx.fillStyle = '#9aa6b8';
        ctx.font = '600 10px ui-monospace, monospace';
        ctx.fillText('← SORTIE (pop(0))', 18, h / 2 - 24);
        ctx.fillText('ENTRÉE (append) →', w - 122, h / 2 + 34);
      } else {
        // LIFO stack
        items.forEach((lbl, idx) => {
          const y = h - 62 - idx * 32;
          const x = w / 2 - 58;
          ctx.fillStyle = idx === items.length - 1 ? '#e89b2d' : '#354152';
          ctx.fillRect(x, y, 116, 26);
          ctx.fillStyle = idx === items.length - 1 ? '#14181f' : '#f1ece1';
          ctx.font = '700 11px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(lbl, w / 2, y + 17);
          ctx.textAlign = 'left';
        });
      }
    } else if (scene === 'tower') {
      const frames = this.preset.frames || ['f(3)', 'f(2)', 'f(1)', 'f(0)=0'];
      frames.forEach((lbl, idx) => {
        const bw = 148 - idx * 14;
        const x = w / 2 - bw / 2;
        const y = h - 56 - idx * 28;
        ctx.fillStyle = idx === frames.length - 1 && this.status === 'success' ? '#2eb872' : '#2f3a4a';
        ctx.fillRect(x, y, bw, 22);
        ctx.strokeStyle = idx === frames.length - 1 ? '#e89b2d' : '#46546a';
        ctx.strokeRect(x, y, bw, 22);
        ctx.fillStyle = '#f1ece1';
        ctx.font = '600 10px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(lbl, w / 2, y + 14);
        ctx.textAlign = 'left';
      });
    } else if (scene === 'map') {
      if (this.preset.mode === 'graph') {
        const nodes = [
          { id: 'A', x: w * 0.2, y: h * 0.45 },
          { id: 'B', x: w * 0.42, y: h * 0.28 },
          { id: 'C', x: w * 0.42, y: h * 0.65 },
          { id: 'D', x: w * 0.72, y: h * 0.28 },
          { id: 'E', x: w * 0.72, y: h * 0.65 },
        ];
        const edges = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'E']];
        ctx.strokeStyle = this.status === 'success' ? '#2eb872' : '#4b5a70';
        ctx.lineWidth = 2;
        edges.forEach(([a, b]) => {
          const na = nodes.find((n) => n.id === a);
          const nb = nodes.find((n) => n.id === b);
          ctx.beginPath();
          ctx.moveTo(na.x, na.y);
          ctx.lineTo(nb.x, nb.y);
          ctx.stroke();
        });
        nodes.forEach((n) => {
          ctx.fillStyle = this.status === 'success' ? '#2eb872' : '#2f3b4b';
          ctx.beginPath();
          ctx.arc(n.x, n.y, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#e89b2d';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = this.status === 'success' ? '#14181f' : '#f1ece1';
          ctx.font = '700 12px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(n.id, n.x, n.y + 4);
          ctx.textAlign = 'left';
        });
      } else {
        // Binary tree
        const vals = this.preset.values || [10, 5, 15, 3, 7, 18];
        const coords = [
          { x: w * 0.5, y: 34, v: vals[0] },
          { x: w * 0.29, y: 80, v: vals[1] },
          { x: w * 0.71, y: 80, v: vals[2] },
          { x: w * 0.18, y: 126, v: vals[3] },
          { x: w * 0.4, y: 126, v: vals[4] },
          { x: w * 0.82, y: 126, v: vals[5] },
        ];
        const links = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]];
        ctx.strokeStyle = '#4b5a70';
        ctx.lineWidth = 2;
        links.forEach(([i, j]) => {
          if (coords[j].v === undefined) return;
          ctx.beginPath();
          ctx.moveTo(coords[i].x, coords[i].y);
          ctx.lineTo(coords[j].x, coords[j].y);
          ctx.stroke();
        });
        coords.forEach((c) => {
          if (c.v === undefined) return;
          const isActive = c.v === this.preset.active || this.status === 'success';
          ctx.fillStyle = isActive ? '#e89b2d' : '#2f3b4b';
          ctx.beginPath();
          ctx.arc(c.x, c.y, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = isActive ? '#14181f' : '#f1ece1';
          ctx.font = '700 11px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(String(c.v), c.x, c.y + 4);
          ctx.textAlign = 'left';
        });
      }
    } else {
      // Bac Arena
      this._drawHero(w * 0.5, h - 54, 1.15, bob, '#e89b2d');
      ctx.fillStyle = '#e89b2d';
      ctx.font = '700 12px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ARÈNE DU BAC NSI', w / 2, 28);
      ctx.fillStyle = '#9aa6b8';
      ctx.font = '500 11px ui-monospace, monospace';
      ctx.fillText(this.status === 'success' ? 'DÉFI RÉUSSI !' : 'OBJECTIF : 8 / 8 PTS', w / 2, 46);
      ctx.textAlign = 'left';
    }

    // Bottom label
    if (this.preset.label) {
      ctx.fillStyle = '#a8b3c2';
      ctx.font = '500 11px ui-monospace, monospace';
      ctx.fillText(this.preset.label, 12, h - 12);
    }

    // Status pill right
    const badgeText =
      this.status === 'success'
        ? 'VALIDÉ'
        : this.status === 'error'
        ? 'À CORRIGER'
        : this.status === 'running'
        ? 'EXÉCUTION...'
        : 'PRÊT';
    const badgeColor =
      this.status === 'success'
        ? '#2eb872'
        : this.status === 'error'
        ? '#e05d52'
        : this.status === 'running'
        ? '#e89b2d'
        : '#64748b';
    ctx.fillStyle = badgeColor;
    ctx.font = '700 10px ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(badgeText, w - 12, h - 12);
    ctx.textAlign = 'left';

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.life -= 0.024;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
      ctx.globalAlpha = 1;
    }
  }
}
