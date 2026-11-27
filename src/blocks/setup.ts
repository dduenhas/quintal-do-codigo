import * as Blockly from 'blockly';
import { store, type GameId } from '../app/store';
import { FieldAngleClock } from './field_angle';

const COLORS = {
  terracotta: '#c95d3f',
  terracottaDeep: '#a6462e',
  mustard: '#b97f20',
  mustardDeep: '#8f6418',
  moss: '#5c7a4e',
  mossDeep: '#405a36',
  sky: '#5f8fa5',
  skyDeep: '#4a7488',
  plum: '#8e4a63',
  plumDeep: '#6d3249',
  ink: '#5f5044',
  inkDeep: '#4b3c30',
};

class QuintalConstants extends Blockly.zelos.ConstantProvider {
  constructor() {
    super();
    this.CORNER_RADIUS = 8;
    this.NOTCH_WIDTH = 24;
    this.NOTCH_HEIGHT = 8;
    this.FIELD_TEXT_FONTSIZE = 14;
    this.MEDIUM_PADDING = 12;
    this.EMPTY_STATEMENT_INPUT_HEIGHT = 40;
    this.ADD_START_HATS = true;
    this.START_HAT_HEIGHT = 18;
    this.START_HAT_WIDTH = 56;
    this.SELECTED_GLOW_COLOUR = '#e3a93c';
    this.SELECTED_GLOW_SIZE = 3;
  }

  override init(): void {
    super.init();
    this.EMPTY_STATEMENT_INPUT_HEIGHT = 40;
    this.FIELD_TEXT_FONTSIZE = 14;
  }
}

class QuintalRenderer extends Blockly.zelos.Renderer {
  protected override makeConstants_(): Blockly.zelos.ConstantProvider {
    return new QuintalConstants();
  }
}

const theme = Blockly.Theme.defineTheme('quintal', {
  name: 'quintal',
  base: Blockly.Themes.Classic,
  blockStyles: {
    movement_blocks: {
      colourPrimary: COLORS.terracotta,
      colourSecondary: '#e08a72',
      colourTertiary: COLORS.terracottaDeep,
    },
    turn_blocks: {
      colourPrimary: COLORS.mustard,
      colourSecondary: '#d9a54a',
      colourTertiary: COLORS.mustardDeep,
    },
    loop_blocks: {
      colourPrimary: COLORS.moss,
      colourSecondary: '#87a276',
      colourTertiary: COLORS.mossDeep,
    },
    logic_blocks: {
      colourPrimary: COLORS.sky,
      colourSecondary: '#8fb8c9',
      colourTertiary: COLORS.skyDeep,
    },
    sensor_blocks: {
      colourPrimary: COLORS.plum,
      colourSecondary: '#b2748a',
      colourTertiary: COLORS.plumDeep,
    },
    math_blocks: {
      colourPrimary: COLORS.ink,
      colourSecondary: '#8b7a6b',
      colourTertiary: COLORS.inkDeep,
    },
  },
  categoryStyles: {
    movement_category: { colour: COLORS.terracotta },
    turn_category: { colour: COLORS.mustard },
    loop_category: { colour: COLORS.moss },
    logic_category: { colour: COLORS.sky },
    sensor_category: { colour: COLORS.plum },
    math_category: { colour: COLORS.ink },
  },
  componentStyles: {
    workspaceBackgroundColour: '#f6ebd9',
    toolboxBackgroundColour: '#e8d6bc',
    toolboxForegroundColour: '#2a211a',
    flyoutBackgroundColour: '#efe0c8',
    flyoutForegroundColour: '#2a211a',
    flyoutOpacity: 0.98,
    scrollbarColour: '#c95d3f',
    scrollbarOpacity: 0.55,
    insertionMarkerColour: '#2a211a',
    insertionMarkerOpacity: 0.35,
    markerColour: '#2a211a',
    cursorColour: '#2a211a',
  },
  fontStyle: {
    family: 'Atkinson Hyperlegible, Segoe UI, sans-serif',
    weight: '700',
    size: 14,
  },
  startHats: true,
});

let ready = false;
let menusWatched = false;
const menuState = new WeakMap<Element, string>();

function watchMenus(): void {
  if (menusWatched) return;
  menusWatched = true;
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      const node = record.target;
      if (!(node instanceof HTMLElement)) continue;
      if (!node.classList.contains('blocklyDropDownDiv') && !node.classList.contains('blocklyWidgetDiv')) continue;
      const shown = node.style.display !== 'none' && node.style.visibility !== 'hidden';
      const next = shown ? 'shown' : 'hidden';
      const prev = menuState.get(node) ?? 'hidden';
      menuState.set(node, next);
      if (prev === 'shown' || next === 'hidden') continue;
      node.classList.remove('is-opening');
      void node.offsetWidth;
      node.classList.add('is-opening');
    }
  });
  observer.observe(document.body, { attributes: true, attributeFilter: ['style'], subtree: true });
}

const resizeObservers = new WeakMap<Blockly.WorkspaceSvg, ResizeObserver>();

function defineBlocks(): void {
  Blockly.defineBlocksWithJsonArray([
    {
      type: 'maze_moveForward',
      message0: 'avançar',
      previousStatement: null,
      nextStatement: null,
      style: 'movement_blocks',
      tooltip: 'O Bino dá um passo para frente.',
    },
    {
      type: 'maze_turn',
      message0: 'virar %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'DIR',
          options: [
            ['à esquerda', 'left'],
            ['à direita', 'right'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'turn_blocks',
      tooltip: 'Gira o Bino sem sair do lugar.',
    },
    {
      type: 'maze_forever',
      message0: 'repita para sempre',
      message1: '%1',
      args1: [{ type: 'input_statement', name: 'DO' }],
      previousStatement: null,
      nextStatement: null,
      style: 'loop_blocks',
      tooltip: 'Repete os blocos de dentro sem parar.',
    },
    {
      type: 'maze_if',
      message0: 'se',
      message1: '%1',
      args1: [
        {
          type: 'field_dropdown',
          name: 'COND',
          options: [
            ['caminho à esquerda', 'left'],
            ['caminho à direita', 'right'],
            ['caminho à frente', 'forward'],
          ],
        },
      ],
      message2: '%1',
      args2: [{ type: 'input_statement', name: 'DO' }],
      previousStatement: null,
      nextStatement: null,
      style: 'logic_blocks',
      tooltip: 'Faz os blocos de dentro só quando o caminho existe.',
    },
    {
      type: 'maze_ifElse',
      message0: 'se',
      message1: '%1',
      args1: [
        {
          type: 'field_dropdown',
          name: 'COND',
          options: [
            ['caminho à esquerda', 'left'],
            ['caminho à direita', 'right'],
            ['caminho à frente', 'forward'],
          ],
        },
      ],
      message2: '%1',
      args2: [{ type: 'input_statement', name: 'DO' }],
      message3: 'senão',
      message4: '%1',
      args4: [{ type: 'input_statement', name: 'ELSE' }],
      previousStatement: null,
      nextStatement: null,
      style: 'logic_blocks',
      tooltip: 'Escolhe um caminho ou outro.',
    },
    {
      type: 'bird_heading',
      message0: 'voar no ângulo %1',
      args0: [{ type: 'field_angle_clock', name: 'ANGLE', value: 45 }],
      previousStatement: null,
      nextStatement: null,
      style: 'movement_blocks',
      tooltip: 'Abre um relógio. O ponteiro é a direção da Fia: 0 vai para a direita, 90 para cima.',
    },
    {
      type: 'bird_ifElse',
      message0: 'se %1',
      args0: [{ type: 'input_value', name: 'COND', check: 'Boolean' }],
      message1: 'então %1',
      args1: [{ type: 'input_statement', name: 'DO' }],
      message2: 'senão %1',
      args2: [{ type: 'input_statement', name: 'ELSE' }],
      previousStatement: null,
      nextStatement: null,
      style: 'logic_blocks',
      tooltip: 'Escolhe o que fazer olhando as condições.',
    },
    {
      type: 'bird_noWorm',
      message0: 'não tem minhoca',
      output: 'Boolean',
      style: 'sensor_blocks',
      tooltip: 'Verdadeiro enquanto a Fia ainda não pegou a minhoca.',
    },
    {
      type: 'bird_position',
      message0: 'posição %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'XY',
          options: [
            ['x', 'x'],
            ['y', 'y'],
          ],
        },
      ],
      output: 'Number',
      style: 'sensor_blocks',
      tooltip: 'Onde a Fia está agora.',
    },
    {
      type: 'bird_compare',
      message0: '%1 %2 %3',
      args0: [
        { type: 'input_value', name: 'A' },
        {
          type: 'field_dropdown',
          name: 'OP',
          options: [
            ['<', '<'],
            ['>', '>'],
            ['=', '='],
          ],
        },
        { type: 'input_value', name: 'B' },
      ],
      output: 'Boolean',
      style: 'logic_blocks',
      tooltip: 'Compara dois números ou posições.',
    },
    {
      type: 'bird_and',
      message0: '%1 e %2',
      args0: [
        { type: 'input_value', name: 'A', check: 'Boolean' },
        { type: 'input_value', name: 'B', check: 'Boolean' },
      ],
      output: 'Boolean',
      style: 'logic_blocks',
      tooltip: 'Só é verdadeiro quando as duas condições são verdadeiras.',
    },
    {
      type: 'q_number',
      message0: '%1',
      args0: [{ type: 'field_number', name: 'NUM', value: 0, min: -1000, max: 1000, precision: 1 }],
      output: 'Number',
      style: 'math_blocks',
      tooltip: 'Um número para comparar.',
    },
  ]);
}

export function setupBlockly(): void {
  if (ready) return;
  try {
    Blockly.fieldRegistry.unregister('field_angle_clock');
  } catch {
    /* ainda não registrado */
  }
  Blockly.fieldRegistry.register('field_angle_clock', FieldAngleClock);
  Blockly.blockRendering.register('quintal', QuintalRenderer);
  defineBlocks();
  ready = true;
}

function category(
  name: string,
  categorystyle: string,
  contents: Blockly.utils.toolbox.ToolboxItemInfo[],
): Blockly.utils.toolbox.ToolboxItemInfo | null {
  if (contents.length === 0) return null;
  return { kind: 'category', name, categorystyle, contents };
}

function compact<T>(items: Array<T | null>): T[] {
  return items.filter((item): item is T => item !== null);
}

export function mazeToolbox(level: number): Blockly.utils.toolbox.ToolboxDefinition {
  const condition = level >= 7 ? 'forward' : 'left';
  const contents = compact([
    category('Mover', 'movement_category', [{ kind: 'block', type: 'maze_moveForward' }]),
    level >= 2
      ? category('Virar', 'turn_category', [
          { kind: 'block', type: 'maze_turn', fields: { DIR: 'left' } },
          { kind: 'block', type: 'maze_turn', fields: { DIR: 'right' } },
        ])
      : null,
    level >= 3
      ? category('Repetir', 'loop_category', [{ kind: 'block', type: 'maze_forever' }])
      : null,
    level >= 6
      ? category('Decidir', 'logic_category', [
          { kind: 'block', type: 'maze_if', fields: { COND: condition } },
          ...(level >= 9
            ? [{ kind: 'block', type: 'maze_ifElse', fields: { COND: condition } }]
            : []),
        ])
      : null,
  ]);
  return { kind: 'categoryToolbox', contents };
}

export function birdToolbox(level: number): Blockly.utils.toolbox.ToolboxDefinition {
  const contents = compact([
    category('Voo', 'movement_category', [
      { kind: 'block', type: 'bird_heading', fields: { ANGLE: 45 } },
    ]),
    level >= 2
      ? category('Decidir', 'logic_category', [{ kind: 'block', type: 'bird_ifElse' }])
      : null,
    level >= 2
      ? category('Sentir', 'sensor_category', [{ kind: 'block', type: 'bird_noWorm' }])
      : null,
    level >= 4
      ? category('Números', 'math_category', [
          { kind: 'block', type: 'bird_position', fields: { XY: 'x' } },
          { kind: 'block', type: 'bird_position', fields: { XY: 'y' } },
          { kind: 'block', type: 'q_number', fields: { NUM: 0 } },
          { kind: 'block', type: 'bird_compare', fields: { OP: '<' } },
        ])
      : null,
    level >= 6
      ? category('Lógica', 'logic_category', [{ kind: 'block', type: 'bird_and' }])
      : null,
  ]);
  return { kind: 'categoryToolbox', contents };
}

export function defaultXml(game: GameId, level: number): string | null {
  if (game === 'maze') {
    if (level === 1) {
      return '<xml xmlns="https://developers.google.com/blockly/xml"><block type="maze_moveForward" x="30" y="20"></block></xml>';
    }
    return null;
  }
  if (level === 1) {
    return '<xml xmlns="https://developers.google.com/blockly/xml"><block type="bird_heading" x="30" y="20"><field name="ANGLE">45</field></block></xml>';
  }
  return '<xml xmlns="https://developers.google.com/blockly/xml"><block type="bird_ifElse" x="30" y="20"></block></xml>';
}

export function createWorkspace(
  container: HTMLElement,
  game: GameId,
  level: number,
): Blockly.WorkspaceSvg {
  setupBlockly();
  const workspace = Blockly.inject(container, {
    toolbox: game === 'maze' ? mazeToolbox(level) : birdToolbox(level),
    theme,
    renderer: 'quintal',
    toolboxPosition: 'start',
    horizontalLayout: false,
    trashcan: true,
    maxTrashcanContents: 12,
    maxBlocks: 60,
    sounds: false,
    media: './blockly-media/',
    zoom: {
      controls: false,
      wheel: true,
      startScale: store.get().settings.largeText ? 1.08 : 0.9,
      maxScale: 1.35,
      minScale: 0.6,
      pinch: true,
    },
    move: {
      scrollbars: true,
      drag: true,
      wheel: true,
    },
    grid: {
      spacing: 22,
      length: 0,
      colour: 'transparent',
      snap: false,
    },
    comments: false,
    collapse: false,
    disable: false,
    oneBasedIndex: false,
    rtl: false,
  });

  const observer = new ResizeObserver(() => Blockly.svgResize(workspace));
  observer.observe(container);
  resizeObservers.set(workspace, observer);
  workspace.addChangeListener((event) => {
    if (event.type === Blockly.Events.FINISHED_LOADING) Blockly.svgResize(workspace);
    if (event.type !== Blockly.Events.TOOLBOX_ITEM_SELECT) return;
    if (!(event as Blockly.Events.ToolboxItemSelect).newItem) return;
    const flyout = container.querySelector('.blocklyFlyout');
    if (!flyout) return;
    flyout.classList.remove('is-opening');
    void flyout.getBoundingClientRect();
    flyout.classList.add('is-opening');
  });
  watchMenus();

  return workspace;
}

export function disposeWorkspace(workspace: Blockly.WorkspaceSvg): void {
  resizeObservers.get(workspace)?.disconnect();
  resizeObservers.delete(workspace);
  workspace.dispose();
}

export function loadProgram(
  workspace: Blockly.WorkspaceSvg,
  game: GameId,
  level: number,
  saved: unknown,
): void {
  if (saved && typeof saved === 'object') {
    try {
      Blockly.serialization.workspaces.load(saved, workspace);
      return;
    } catch {
      /* programa antigo inválido */
    }
  }
  const xml = defaultXml(game, level);
  if (!xml) return;
  try {
    Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(xml), workspace);
  } catch {
    /* ignora XML inválido */
  }
}

export function saveProgram(workspace: Blockly.WorkspaceSvg): unknown {
  return Blockly.serialization.workspaces.save(workspace);
}
