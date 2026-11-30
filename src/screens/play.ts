import * as Blockly from 'blockly';
import { icon } from '../art/art';
import { audio } from '../audio/engine';
import { catalog, findLevel, maxLevel } from '../app/catalog';
import type { Go } from '../app/route';
import type { GameId, StarSet } from '../app/store';
import { store } from '../app/store';
import { createWorkspace, disposeWorkspace, loadProgram, saveProgram } from '../blocks/setup';
import { BirdSession } from '../games/bird/session';
import { MazeSession } from '../games/maze/session';
import type { BirdLevel, MazeLevel, RunOutcome, RunStatus, SessionProgress } from '../games/types';
import { countBlocks } from '../runtime/compiler';
import { scoreStars } from '../runtime/stars';
import { screenTools } from '../ui/chrome';
import { levelNav } from '../ui/level-nav';
import { el, iconButton, modal, starsMarkup, type ModalAction } from '../ui/ui';

const PROGRAM_EVENTS = new Set<string>([
  Blockly.Events.BLOCK_CREATE,
  Blockly.Events.BLOCK_DELETE,
  Blockly.Events.BLOCK_CHANGE,
  Blockly.Events.BLOCK_MOVE,
]);

function outcomeCopy(game: GameId, status: RunStatus): { title: string; text: string } {
  if (status === 'win') return { title: catalog[game].win, text: 'Olha as estrelas que você ganhou.' };
  if (status === 'crash') return { title: 'Quase!', text: catalog[game].crash };
  if (status === 'empty') {
    return { title: 'O programa está vazio', text: 'Arraste um bloco para a área do programa.' };
  }
  if (status === 'cancelled') return { title: 'Parou', text: 'A execução foi interrompida.' };
  return {
    title: 'Não chegou ao fim',
    text: 'O programa andou demais sem achar o destino. Tente um caminho que saiba parar.',
  };
}

function headingAngles(workspace: Blockly.WorkspaceSvg): number[] {
  return workspace
    .getAllBlocks(false)
    .filter((block) => block.type === 'bird_heading')
    .map((block) => Number(block.getFieldValue('ANGLE')))
    .filter((angle) => Number.isFinite(angle));
}

export function renderPlay(host: HTMLElement, game: GameId, levelId: number, go: Go): () => void {
  const found = findLevel(game, levelId);
  if (!found) return () => undefined;
  const level = found;

  const info = catalog[game];
  const screen = el('main', 'play');
  const head = el('header', 'play-head');
  const back = iconButton('back', 'Voltar às fases');
  back.addEventListener('click', () => go({ name: 'map', game }));

  const titles = el('div', 'play-titles');
  const title = el('h1', 'play-title');
  title.textContent = level.name;
  const concept = el('p', 'play-concept');
  concept.textContent = `${level.id}. ${level.concept}`;
  titles.append(title, concept);

  const stats = el('p', 'play-stats');
  stats.setAttribute('aria-live', 'polite');
  const bonus = el('span', 'stat');
  const blocks = el('span', 'stat');
  stats.append(bonus, blocks);

  const hintBtn = iconButton('hint', 'Pedir dica');
  head.append(levelNav(game, level.id, go), back, titles, stats, hintBtn, screenTools(() => go({ name: 'home' })));

  const stage = el('section', 'play-stage');
  stage.setAttribute('aria-label', game === 'maze' ? 'Labirinto' : 'Céu');
  const stageHost = el('div', 'stage-host');
  stage.append(stageHost);

  const controls = el('div', 'play-controls');
  const runBtn = el('button', 'btn btn-primary');
  runBtn.type = 'button';
  runBtn.innerHTML = `${icon('play')}<span>Executar</span>`;
  const stepBtn = el('button', 'btn btn-ghost');
  stepBtn.type = 'button';
  stepBtn.innerHTML = `${icon('step')}<span>Passo</span>`;
  const pauseBtn = el('button', 'btn btn-ghost');
  pauseBtn.type = 'button';
  pauseBtn.innerHTML = `${icon('pause')}<span>Pausar</span>`;
  const resetBtn = el('button', 'btn btn-ghost');
  resetBtn.type = 'button';
  resetBtn.innerHTML = `${icon('rewind')}<span>Recomeçar</span>`;
  const speedBtn = el('button', 'btn btn-ghost');
  speedBtn.type = 'button';
  controls.append(runBtn, stepBtn, pauseBtn, resetBtn, speedBtn);

  const editor = el('section', 'play-editor');
  const editorLabel = el('p', 'editor-label');
  editorLabel.textContent = 'Programa';
  const blocklyHost = el('div', 'blockly-host');
  editor.append(editorLabel, blocklyHost);

  const board = el('section', 'play-board');
  board.append(stage, controls);
  screen.append(head, board, editor);
  host.append(screen);
  document.title = `${level.name} · Quintal do Código`;
  document.body.classList.add('is-playing');

  const workspace = createWorkspace(blocklyHost, game, level.id);
  loadProgram(workspace, game, level.id, store.recallProgram(game, level.id));

  let generation = 0;
  let runStamp = 0;
  let resultOpen = false;
  let speed = 1;
  let saveTimer = 0;

  const session =
    game === 'maze'
      ? new MazeSession({
          host: stageHost,
          workspace,
          level: level as MazeLevel,
          onFinish: (outcome) => {
            void showResult(outcome);
          },
          onProgress: paintProgress,
        })
      : new BirdSession({
          host: stageHost,
          workspace,
          level: level as BirdLevel,
          onFinish: (outcome) => {
            void showResult(outcome);
          },
          onProgress: paintProgress,
        });

  session.setSpeed(speed);
  paintSpeed();
  paintProgress({
    collected: 0,
    totalBonus: game === 'maze' ? (level as MazeLevel).dew.length : (level as BirdLevel).feathers.length,
    blocks: countBlocks(workspace),
  });
  if (session instanceof BirdSession) session.updateRays(headingAngles(workspace));
  requestAnimationFrame(() => Blockly.svgResize(workspace));
  const onHide = (): void => remember();
  window.addEventListener('pagehide', onHide);

  function paintSpeed(): void {
    speedBtn.innerHTML = `${icon(speed === 1 ? 'turtle' : 'hare')}<span>${speed === 1 ? 'Devagar' : 'Rápido'}</span>`;
    speedBtn.setAttribute('aria-label', speed === 1 ? 'Velocidade devagar' : 'Velocidade rápida');
  }

  function paintProgress(progress: SessionProgress): void {
    bonus.textContent = `${info.bonus} ${progress.collected}/${progress.totalBonus}`;
    const used = countBlocks(workspace);
    blocks.textContent = `Blocos ${used}/${level.budget}`;
    blocks.classList.toggle('is-over', used > level.budget);
  }

  function setBusy(busy: boolean): void {
    runBtn.disabled = busy || resultOpen;
    stepBtn.disabled = busy || resultOpen;
  }

  function remember(): void {
    store.rememberProgram(game, level.id, saveProgram(workspace));
  }

  function scheduleSave(): void {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(remember, 250);
  }

  hintBtn.addEventListener('click', () => {
    const seen = store.get().seenHints;
    let index = level.hints.findIndex((_, hintIndex) => !seen.includes(`${game}:${level.id}:${hintIndex}`));
    if (index < 0) index = level.hints.length - 1;
    const text = level.hints[index] ?? level.hints[0];
    store.markHint(`${game}:${level.id}:${index}`);
    audio.play('hint');
    audio.speak(text);
    const body = el('p', 'hint-copy');
    body.textContent = text;
    void modal({
      title: `Dica ${index + 1} de 3`,
      body,
      sticker: icon('hint'),
      actions: [{ label: 'Entendi', value: 'ok', kind: 'primary' }],
    });
  });

  workspace.addChangeListener((event: Blockly.Events.Abstract) => {
    if (event.isUiEvent || !PROGRAM_EVENTS.has(event.type)) return;
    generation += 1;
    session.invalidate();
    audio.setRunLayer(false);
    setBusy(false);
    scheduleSave();
    paintProgress({
      collected: 0,
      totalBonus: game === 'maze' ? (level as MazeLevel).dew.length : (level as BirdLevel).feathers.length,
      blocks: countBlocks(workspace),
    });
    if (session instanceof BirdSession) session.updateRays(headingAngles(workspace));
  });

  runBtn.addEventListener('click', () => {
    if (resultOpen || session.isRunning) return;
    runStamp = generation;
    audio.play('run');
    audio.setRunLayer(true);
    setBusy(true);
    void session.run().finally(() => {
      audio.setRunLayer(false);
      if (!resultOpen) setBusy(false);
    });
  });

  stepBtn.addEventListener('click', () => {
    if (resultOpen || session.isRunning) return;
    runStamp = generation;
    audio.play('ui');
    setBusy(true);
    void session.step().finally(() => {
      if (!resultOpen) setBusy(false);
    });
  });

  pauseBtn.addEventListener('click', () => {
    audio.play('ui');
    session.pause();
    const paused = session.isPaused;
    pauseBtn.innerHTML = `${icon(paused ? 'play' : 'pause')}<span>${paused ? 'Continuar' : 'Pausar'}</span>`;
  });

  resetBtn.addEventListener('click', () => {
    audio.play('ui');
    generation += 1;
    session.reset();
    audio.setRunLayer(false);
    resultOpen = false;
    setBusy(false);
    pauseBtn.innerHTML = `${icon('pause')}<span>Pausar</span>`;
  });

  speedBtn.addEventListener('click', () => {
    audio.play('ui');
    speed = speed === 1 ? 2 : 1;
    session.setSpeed(speed);
    paintSpeed();
  });

  async function showResult(outcome: RunOutcome): Promise<void> {
    const stamp = runStamp;
    if (resultOpen || generation !== stamp) return;
    if (outcome.status !== 'win') return;
    resultOpen = true;
    setBusy(true);
    const stars: StarSet = scoreStars(
      outcome.status,
      outcome.collected,
      outcome.totalBonus,
      outcome.blocks,
      level.budget,
    );
    const before = store.get().games[game].unlocked;
    if (stars[0]) store.recordWin(game, level.id, stars, outcome.blocks, maxLevel(game));
    if (store.get().games[game].unlocked > before) audio.play('unlock');
    if (stars.some(Boolean)) audio.play('star');

    const copy = outcomeCopy(game, outcome.status);
    const body = el('div', 'result');
    if (outcome.status === 'win') {
      const row = el('div', 'result-stars');
      row.innerHTML = starsMarkup(stars);
      body.append(row);
    }
    const text = el('p', 'result-copy');
    text.textContent = copy.text;
    const goals = el('ul', 'result-goals');
    const labels = [level.goals.finish, level.goals.bonus, level.goals.budget];
    stars.forEach((on, index) => {
      const item = el('li', on ? 'is-done' : '');
      item.innerHTML = icon(on ? 'check' : 'starEmpty');
      const label = el('span');
      label.textContent = labels[index] ?? '';
      item.append(label);
      goals.append(item);
    });
    body.append(text, goals);

    const actions: ModalAction[] = [];
    if (outcome.status === 'win' && level.id < maxLevel(game)) {
      actions.push({ label: 'Próxima fase', value: 'next', kind: 'primary' });
    }
    actions.push({
      label: outcome.status === 'win' ? 'Jogar de novo' : 'Tentar de novo',
      value: 'again',
      kind: outcome.status === 'win' ? 'ghost' : 'primary',
    });
    actions.push({ label: 'Fases', value: 'map', kind: 'ghost' });

    const choice = await modal({
      title: copy.title,
      body,
      actions,
      sticker: outcome.status === 'win' ? icon('star') : undefined,
      festive: outcome.status === 'win',
    });
    if (generation !== stamp) {
      resultOpen = false;
      setBusy(false);
      return;
    }
    resultOpen = false;
    setBusy(false);
    if (choice === 'again') {
      session.reset();
      pauseBtn.innerHTML = `${icon('pause')}<span>Pausar</span>`;
    } else if (choice === 'next') {
      go({ name: 'play', game, level: level.id + 1 });
    } else if (choice === 'map') {
      go({ name: 'map', game });
    }
  }

  return () => {
    window.clearTimeout(saveTimer);
    window.removeEventListener('pagehide', onHide);
    remember();
    generation += 1;
    session.dispose();
    disposeWorkspace(workspace);
    document.body.classList.remove('is-playing');
  };
}
