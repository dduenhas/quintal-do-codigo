import type * as Blockly from 'blockly';
import { audio } from '../../audio/engine';
import { birdBackdrop, featherSvg, fiaSvg, nestSvg, svgInner, wormSvg } from '../../art/art';
import { el, sleep } from '../../ui/ui';
import type { BirdCond, BirdEvent, BirdLevel, BirdOp, RunOutcome, SessionProgress } from '../types';
import { compileBird, countBlocks } from '../../runtime/compiler';
import { runBird } from '../../runtime/interpreter';

const NS = 'http://www.w3.org/2000/svg';

interface SceneTag {
  x: number;
  y: number;
  text: string;
}

function solutionUsesWorm(ops: BirdOp[]): boolean {
  const condUses = (cond: BirdCond): boolean => {
    if (cond.kind === 'noWorm') return true;
    if (cond.kind === 'and') return condUses(cond.a) || condUses(cond.b);
    return false;
  };
  return ops.some(
    (op) => op.kind === 'if' && (condUses(op.cond) || solutionUsesWorm(op.then) || solutionUsesWorm(op.else)),
  );
}

function separateTags(tags: SceneTag[]): void {
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < tags.length; i++) {
      for (let j = i + 1; j < tags.length; j++) {
        const a = tags[i];
        const b = tags[j];
        if (Math.hypot(a.x - b.x, a.y - b.y) >= 10) continue;
        const lower = a.y >= b.y ? a : b;
        const dir = lower.x <= 50 ? 1 : -1;
        lower.x = Math.min(92, Math.max(8, lower.x + dir * 12));
      }
    }
  }
}

export interface BirdSessionOptions {
  host: HTMLElement;
  workspace: Blockly.WorkspaceSvg;
  level: BirdLevel;
  onFinish: (outcome: RunOutcome, events: BirdEvent[]) => void;
  onProgress: (progress: SessionProgress) => void;
}

export class BirdSession {
  private readonly host: HTMLElement;
  private readonly workspace: Blockly.WorkspaceSvg;
  private readonly level: BirdLevel;
  private readonly onFinish: BirdSessionOptions['onFinish'];
  private readonly onProgress: BirdSessionOptions['onProgress'];

  private scene!: HTMLElement;
  private actor!: SVGGElement;
  private trailPath!: SVGPathElement;
  private rays!: SVGGElement;
  private nestEl!: SVGGElement;
  private wormEl: SVGGElement | null = null;
  private featherEls = new Map<string, SVGGElement>();

  private birdX = 0;
  private birdY = 0;
  private birdAngle = 0;
  private trailPoints: Array<[number, number]> = [];
  private seen = new Set<string>();

  private events: BirdEvent[] = [];
  private outcome: RunOutcome | null = null;
  private index = 0;
  private running = false;
  private paused = false;
  private finished = false;
  private busy = false;
  private token = 0;
  private speed = 1;
  private stepCount = 0;
  private visual = { x: 0, y: 0, angle: 0 };
  private frame = 0;

  constructor(options: BirdSessionOptions) {
    this.host = options.host;
    this.workspace = options.workspace;
    this.level = options.level;
    this.onFinish = options.onFinish;
    this.onProgress = options.onProgress;
    this.build();
    this.resetScene();
    this.emitProgress();
  }

  private build(): void {
    this.host.innerHTML = '';
    this.scene = el('div', 'bird-scene');
    const backdrop = el('div', 'bird-backdrop');
    backdrop.innerHTML = birdBackdrop();
    const world = document.createElementNS(NS, 'svg');
    world.setAttribute('class', 'bird-world');
    world.setAttribute('viewBox', '0 0 100 100');
    world.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    world.setAttribute('role', 'img');
    world.setAttribute('aria-label', `Voo da fase ${this.level.id}`);
    world.innerHTML = `
      <g class="bird-guides"></g>
      <g class="bird-walls"></g>
      <g class="bird-trail"><path class="bird-trail-line" fill="none"></path></g>
      <g class="bird-feathers"></g>
      <g class="bird-nest"></g>
      <g class="bird-worm"></g>
      <g class="bird-rays"></g>
      <g class="bird-actor"><g class="bird-art">${svgInner(fiaSvg())}</g></g>
      <g class="bird-tags"></g>
    `;

    const tags: SceneTag[] = [];
    const guides = world.querySelector('.bird-guides') as SVGGElement;
    let xLabelRow = 0;
    guides.innerHTML = (this.level.guides ?? [])
      .map((guide) => {
        if (guide.axis === 'x') {
          tags.push({ x: guide.value, y: 7 + xLabelRow * 7, text: `x = ${guide.value}` });
          xLabelRow += 1;
          return `<line class="bird-guide" x1="${guide.value}" y1="3" x2="${guide.value}" y2="97"/>`;
        }
        tags.push({ x: 14, y: Math.max(6, guide.value - 3), text: `y = ${guide.value}` });
        return `<line class="bird-guide" x1="3" y1="${guide.value}" x2="97" y2="${guide.value}"/>`;
      })
      .join('');

    const walls = world.querySelector('.bird-walls') as SVGGElement;
    walls.innerHTML = this.level.walls
      .map((wall) => {
        const midX = (wall.x1 + wall.x2) / 2;
        const midY = (wall.y1 + wall.y2) / 2;
        const dx = wall.x2 - wall.x1;
        const dy = wall.y2 - wall.y1;
        const length = Math.hypot(dx, dy) || 1;
        tags.push({
          x: Math.min(92, Math.max(8, midX + (-dy / length) * 6)),
          y: Math.min(96, Math.max(6, midY + (dx / length) * 6)),
          text: 'galho',
        });
        return `
          <line x1="${wall.x1}" y1="${wall.y1}" x2="${wall.x2}" y2="${wall.y2}" stroke="#3d2918" stroke-width="4.6" stroke-linecap="round"/>
          <line x1="${wall.x1}" y1="${wall.y1}" x2="${wall.x2}" y2="${wall.y2}" stroke="#6b8f4e" stroke-width="2.2" stroke-linecap="round"/>
        `;
      })
      .join('');

    const feathers = world.querySelector('.bird-feathers') as SVGGElement;
    feathers.innerHTML = this.level.feathers
      .map((feather, index) => {
        return `<g class="bird-feather" data-id="f${index}" transform="translate(${feather.x} ${feather.y}) scale(0.13) translate(-22 -24)">${svgInner(featherSvg())}</g>`;
      })
      .join('');

    const nest = world.querySelector('.bird-nest') as SVGGElement;
    const nestLabelY = this.level.nest.y < 16 ? this.level.nest.y + 11 : this.level.nest.y - 8;
    tags.push({ x: this.level.nest.x, y: nestLabelY, text: 'ninho' });
    nest.innerHTML = `
      <g transform="translate(${this.level.nest.x} ${this.level.nest.y}) scale(0.11) translate(-55 -43)">${svgInner(nestSvg())}</g>
    `;

    const worm = world.querySelector('.bird-worm') as SVGGElement;
    if (this.level.worm) {
      const wormLabelY = this.level.worm.y > 88 ? this.level.worm.y - 7 : this.level.worm.y + 8;
      tags.push({ x: this.level.worm.x, y: wormLabelY, text: 'minhoca' });
      worm.innerHTML = `
        <g transform="translate(${this.level.worm.x} ${this.level.worm.y}) scale(0.12) translate(-42 -32)">${svgInner(wormSvg())}</g>
      `;
      this.wormEl = worm;
    } else {
      worm.remove();
      this.wormEl = null;
    }

    separateTags(tags);
    const tagLayer = world.querySelector('.bird-tags') as SVGGElement;
    tagLayer.innerHTML = tags
      .map(
        (tag) =>
          `<text class="bird-tag" x="${tag.x.toFixed(1)}" y="${tag.y.toFixed(1)}" text-anchor="middle">${tag.text}</text>`,
      )
      .join('');

    this.actor = world.querySelector('.bird-actor') as SVGGElement;
    this.trailPath = world.querySelector('.bird-trail-line') as SVGPathElement;
    this.rays = world.querySelector('.bird-rays') as SVGGElement;
    this.nestEl = nest;
    this.featherEls.clear();
    world.querySelectorAll<SVGGElement>('.bird-feather').forEach((node) => {
      const id = node.dataset.id;
      if (id) this.featherEls.set(id, node);
    });

    const frame = el('div', 'bird-frame');
    frame.append(backdrop, world);
    const brief = el('p', 'bird-brief');
    brief.textContent = this.level.mission;
    const key = el('ul', 'bird-key');
    key.append(
      this.keyItem('ninho', 'destino'),
      this.keyItem('pena', 'estrela extra'),
    );
    if (this.level.worm) {
      key.append(this.keyItem('minhoca', solutionUsesWorm(this.level.solution) ? 'muda o caminho' : 'no caminho'));
    }
    if (this.level.walls.length) key.append(this.keyItem('galho', 'obstáculo'));
    this.scene.append(brief, frame, key);
    this.host.appendChild(this.scene);
  }

  private keyItem(name: string, meaning: string): HTMLElement {
    const item = el('li');
    const term = el('strong');
    term.textContent = name;
    item.append(term, document.createTextNode(` ${meaning}`));
    return item;
  }

  private writePose(x: number, y: number, angle: number): void {
    this.visual = { x, y, angle };
    this.actor.setAttribute(
      'transform',
      `translate(${x} ${y}) rotate(${-angle}) scale(0.085) translate(-76 -58)`,
    );
  }

  private placeBird(x: number, y: number, angle: number, animate: boolean): void {
    const token = ++this.frame;
    const from = { ...this.visual };
    const reduced = document.documentElement.classList.contains('reduced-motion');
    if (!animate || reduced) {
      this.writePose(x, y, angle);
      return;
    }
    const start = performance.now();
    const dur = 120;
    let turn = angle - from.angle;
    while (turn > 180) turn -= 360;
    while (turn < -180) turn += 360;
    const tick = (now: number) => {
      if (token !== this.frame) return;
      const t = Math.min(1, (now - start) / dur);
      const ease = 1 - (1 - t) * (1 - t);
      this.writePose(from.x + (x - from.x) * ease, from.y + (y - from.y) * ease, from.angle + turn * ease);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  private resetScene(): void {
    this.birdX = this.level.start.x;
    this.birdY = this.level.start.y;
    this.birdAngle = this.level.startAngle;
    this.placeBird(this.birdX, this.birdY, this.birdAngle, false);
    this.actor.classList.remove('is-happy', 'is-dizzy', 'is-flying');
    this.scene.classList.remove('is-shaking');
    this.trailPoints = [];
    this.trailPath.setAttribute('d', '');
    this.rays.innerHTML = '';
    this.seen.clear();
    this.stepCount = 0;
    this.featherEls.forEach((node) => node.classList.remove('is-gone'));
    this.wormEl?.classList.remove('is-gone');
    this.nestEl.classList.remove('is-bouncing');
    this.workspace.highlightBlock(null);
  }

  private emitProgress(): void {
    this.onProgress({
      collected: Array.from(this.seen).filter((id) => id !== 'worm').length,
      totalBonus: this.level.feathers.length,
      blocks: this.outcome?.blocks ?? countBlocks(this.workspace),
    });
  }

  private ensure(): void {
    if (this.outcome) return;
    const { ops, blocks } = compileBird(this.workspace);
    const run = runBird(ops, this.level, blocks);
    this.events = run.outcome.status === 'timeout' ? run.events.slice(0, 80) : run.events;
    this.outcome = run.outcome;
    this.index = 0;
    this.finished = false;
    this.resetScene();
    this.emitProgress();
  }

  private finish(): void {
    if (this.finished || !this.outcome) return;
    this.finished = true;
    this.running = false;
    this.paused = false;
    this.onFinish(this.outcome, this.events);
  }

  private updateTrail(): void {
    const points = this.trailPoints;
    if (points.length > 260) points.splice(0, points.length - 260);
    this.trailPath.setAttribute(
      'd',
      points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point[0].toFixed(2)} ${point[1].toFixed(2)}`).join(' '),
    );
  }

  private async apply(event: BirdEvent): Promise<void> {
    if (event.blockId) this.workspace.highlightBlock(event.blockId);
    switch (event.kind) {
      case 'fly': {
        this.birdX = event.x;
        this.birdY = event.y;
        this.birdAngle = event.angle;
        this.placeBird(event.x, event.y, event.angle, true);
        this.trailPoints.push([event.x, event.y]);
        this.updateTrail();
        this.actor.classList.add('is-flying');
        window.setTimeout(() => this.actor.classList.remove('is-flying'), 170);
        this.stepCount++;
        if (this.stepCount % 3 === 0) audio.play('step');
        await sleep(70 / this.speed);
        break;
      }
      case 'collect': {
        for (const id of event.collected) {
          if (this.seen.has(id)) continue;
          this.seen.add(id);
          if (id === 'worm') {
            this.wormEl?.classList.add('is-gone');
            audio.play('worm');
          } else {
            this.featherEls.get(id)?.classList.add('is-gone');
            audio.play('dew');
          }
        }
        await sleep(90 / this.speed);
        break;
      }
      case 'crash':
        this.actor.classList.add('is-dizzy');
        this.scene.classList.add('is-shaking');
        audio.play('bump');
        window.setTimeout(() => this.scene.classList.remove('is-shaking'), 520);
        await sleep(640 / this.speed);
        break;
      case 'win':
        this.actor.classList.add('is-happy');
        this.nestEl.classList.add('is-bouncing');
        audio.play('win');
        this.confetti();
        await sleep(760 / this.speed);
        break;
    }
  }

  private confetti(): void {
    const layer = el('div', 'confetti');
    const colours = ['#c95d3f', '#e3a93c', '#5c7a4e', '#8fb8c9', '#8e4a63'];
    for (let i = 0; i < 22; i++) {
      const bit = el('span', 'confetti-bit');
      bit.style.left = `${8 + Math.random() * 84}%`;
      bit.style.background = colours[i % colours.length];
      bit.style.animationDelay = `${Math.random() * 0.25}s`;
      bit.style.animationDuration = `${0.9 + Math.random() * 0.6}s`;
      layer.appendChild(bit);
    }
    this.host.appendChild(layer);
    window.setTimeout(() => layer.remove(), 1800);
  }

  updateRays(angles: number[]): void {
    if (this.running || this.finished) return;
    const unique = Array.from(new Set(angles.map((angle) => Math.round(angle))));
    this.rays.innerHTML = unique
      .slice(0, 4)
      .map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const x1 = this.birdX;
        const y1 = this.birdY;
        const x2 = this.birdX + Math.cos(rad) * 34;
        const y2 = y1 - Math.sin(rad) * 34;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#b97f20" stroke-width="0.9" stroke-dasharray="1.6 1.6" stroke-linecap="round" opacity=".8"/><circle cx="${x2}" cy="${y2}" r="1.1" fill="#b97f20" opacity=".85"/>`;
      })
      .join('');
  }

  async run(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.ensure();
    if (this.finished) this.reset();
    this.rays.innerHTML = '';
    this.running = true;
    const token = ++this.token;
    while (this.index < this.events.length && token === this.token) {
      if (this.paused) {
        await sleep(70);
        continue;
      }
      const event = this.events[this.index++];
      await this.apply(event);
      this.emitProgress();
      if (event.kind === 'win' || event.kind === 'crash') {
        this.busy = false;
        this.finish();
        return;
      }
    }
    if (token !== this.token) {
      this.busy = false;
      return;
    }
    this.busy = false;
    this.running = false;
    this.finish();
  }

  async step(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.ensure();
    if (this.finished) this.reset();
    this.rays.innerHTML = '';
    if (this.index >= this.events.length) {
      this.busy = false;
      this.finish();
      return;
    }
    const event = this.events[this.index++];
    await this.apply(event);
    this.emitProgress();
    const terminal = event.kind === 'win' || event.kind === 'crash' || this.index >= this.events.length;
    this.busy = false;
    if (terminal) this.finish();
  }

  pause(): void {
    if (!this.running) return;
    this.paused = !this.paused;
  }

  get isPaused(): boolean {
    return this.paused;
  }

  get isRunning(): boolean {
    return this.running;
  }

  setSpeed(speed: number): void {
    this.speed = speed;
  }

  reset(): void {
    this.token++;
    this.running = false;
    this.paused = false;
    this.finished = false;
    this.busy = false;
    this.index = 0;
    this.resetScene();
    this.emitProgress();
  }

  invalidate(): void {
    this.token++;
    this.running = false;
    this.paused = false;
    this.finished = false;
    this.busy = false;
    this.index = 0;
    this.events = [];
    this.outcome = null;
    this.resetScene();
    this.emitProgress();
  }

  dispose(): void {
    this.token++;
    this.frame++;
    this.host.innerHTML = '';
  }
}
