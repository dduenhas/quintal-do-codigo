import type * as Blockly from 'blockly';
import { audio } from '../../audio/engine';
import { binoSvg, dewSvg, goalTileSvg, hedgeTileSvg, pathTileSvg, startTileSvg } from '../../art/art';
import { el, sleep } from '../../ui/ui';
import type { MazeEvent, MazeLevel, RunOutcome, SessionProgress } from '../types';
import { compileMaze, countBlocks } from '../../runtime/compiler';
import { runMaze } from '../../runtime/interpreter';

export interface MazeSessionOptions {
  host: HTMLElement;
  workspace: Blockly.WorkspaceSvg;
  level: MazeLevel;
  onFinish: (outcome: RunOutcome, events: MazeEvent[]) => void;
  onProgress: (progress: SessionProgress) => void;
}

export class MazeSession {
  private readonly host: HTMLElement;
  private readonly workspace: Blockly.WorkspaceSvg;
  private readonly level: MazeLevel;
  private readonly onFinish: MazeSessionOptions['onFinish'];
  private readonly onProgress: MazeSessionOptions['onProgress'];

  private board!: HTMLElement;
  private bino!: HTMLElement;
  private trail!: HTMLElement;
  private dewEls: HTMLElement[] = [];
  private cols = 0;
  private rows = 0;

  private events: MazeEvent[] = [];
  private outcome: RunOutcome | null = null;
  private index = 0;
  private seen = new Set<number>();
  private running = false;
  private paused = false;
  private finished = false;
  private busy = false;
  private token = 0;
  private speed = 1;

  constructor(options: MazeSessionOptions) {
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
    const wrap = el('div', 'maze-wrap');
    const board = el('div', 'maze-board');
    this.cols = this.level.map[0].length;
    this.rows = this.level.map.length;
    board.style.setProperty('--cols', String(this.cols));
    board.style.setProperty('--rows', String(this.rows));
    board.style.gridTemplateColumns = `repeat(${this.cols}, 1fr)`;
    board.setAttribute('role', 'img');
    board.setAttribute('aria-label', `Labirinto da fase ${this.level.id}`);

    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const char = this.level.map[y][x];
        const cell = el('div', `maze-cell cell-${char === '#' ? 'hedge' : char === 'S' ? 'start' : char === 'G' ? 'goal' : 'path'}`);
        cell.innerHTML =
          char === '#' ? hedgeTileSvg() : char === 'S' ? startTileSvg() : char === 'G' ? goalTileSvg() : pathTileSvg();
        board.appendChild(cell);
      }
    }

    this.trail = el('div', 'maze-trail');
    const dewLayer = el('div', 'maze-dew');
    this.level.dew.forEach((point, index) => {
      const node = el('div', 'dew');
      node.innerHTML = dewSvg();
      node.style.left = `${((point.x + 0.5) / this.cols) * 100}%`;
      node.style.top = `${((point.y + 0.5) / this.rows) * 100}%`;
      node.dataset.index = String(index);
      dewLayer.appendChild(node);
      this.dewEls.push(node);
    });

    this.bino = el('div', 'maze-bino', binoSvg());
    this.bino.setAttribute('aria-hidden', 'true');

    board.append(this.trail, dewLayer, this.bino);
    wrap.appendChild(board);
    this.host.appendChild(wrap);
    this.board = board;
  }

  private cellStyle(x: number, y: number): { left: string; top: string } {
    return {
      left: `${((x + 0.5) / this.cols) * 100}%`,
      top: `${((y + 0.5) / this.rows) * 100}%`,
    };
  }

  private placeBino(x: number, y: number, dir: number, animate: boolean): void {
    if (!animate) {
      this.bino.classList.add('is-instant');
      this.bino.getBoundingClientRect();
    }
    const style = this.cellStyle(x, y);
    this.bino.style.left = style.left;
    this.bino.style.top = style.top;
    this.bino.style.setProperty('--dir', `${dir * 90}deg`);
    if (!animate) {
      requestAnimationFrame(() => this.bino.classList.remove('is-instant'));
    }
  }

  private addTrail(x: number, y: number): void {
    const dot = el('span', 'trail-dot');
    const style = this.cellStyle(x, y);
    dot.style.left = style.left;
    dot.style.top = style.top;
    this.trail.appendChild(dot);
    while (this.trail.childElementCount > 80) this.trail.firstElementChild?.remove();
  }

  private resetScene(): void {
    const start = this.findStart();
    this.placeBino(start.x, start.y, this.level.startDir, false);
    this.bino.classList.remove('is-happy', 'is-dizzy', 'is-walking');
    this.trail.innerHTML = '';
    this.dewEls.forEach((node) => node.classList.remove('is-gone'));
    this.seen.clear();
    this.workspace.highlightBlock(null);
  }

  private findStart(): { x: number; y: number } {
    for (let y = 0; y < this.rows; y++) {
      const x = this.level.map[y].indexOf('S');
      if (x >= 0) return { x, y };
    }
    return { x: 1, y: 1 };
  }

  private emitProgress(): void {
    this.onProgress({
      collected: this.seen.size,
      totalBonus: this.level.dew.length,
      blocks: this.outcome?.blocks ?? countBlocks(this.workspace),
    });
  }

  private ensure(): void {
    if (this.outcome) return;
    const { ops, blocks } = compileMaze(this.workspace);
    const run = runMaze(ops, this.level, blocks);
    this.events = run.outcome.status === 'timeout' ? run.events.slice(0, 40) : run.events;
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

  private async apply(event: MazeEvent): Promise<void> {
    if (event.blockId) this.workspace.highlightBlock(event.blockId);
    switch (event.kind) {
      case 'check':
        await sleep(80 / this.speed);
        break;
      case 'move':
        this.bino.classList.add('is-walking');
        this.placeBino(event.x, event.y, event.dir, true);
        this.addTrail(event.x, event.y);
        audio.play('step');
        await sleep(340 / this.speed);
        this.bino.classList.remove('is-walking');
        break;
      case 'turn':
        this.placeBino(event.x, event.y, event.dir, true);
        audio.play('turn');
        await sleep(280 / this.speed);
        break;
      case 'collect':
        for (const index of event.collected) {
          if (this.seen.has(index)) continue;
          this.seen.add(index);
          const node = this.dewEls[index];
          if (node) {
            node.classList.add('is-gone');

          }
        }
        audio.play('dew');
        await sleep(100 / this.speed);
        break;
      case 'crash':
        this.bino.classList.add('is-dizzy');
        this.board.classList.add('is-shaking');
        audio.play('bump');
        window.setTimeout(() => this.board.classList.remove('is-shaking'), 520);
        await sleep(620 / this.speed);
        break;
      case 'win':
        this.bino.classList.add('is-happy');
        audio.play('win');
        this.confetti();
        await sleep(720 / this.speed);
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
      bit.style.transform = `rotate(${Math.random() * 180}deg)`;
      layer.appendChild(bit);
    }
    this.host.appendChild(layer);
    window.setTimeout(() => layer.remove(), 1800);
  }

  async run(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.ensure();
    if (this.finished) {
      this.reset();
    }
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
    this.host.innerHTML = '';
  }
}
