import type { BirdCond, BirdLevel, BirdOp } from '../types';

const fly = (angle: number): BirdOp => ({ kind: 'fly', angle });
const noWorm: BirdCond = { kind: 'noWorm' };
const cmp = (xy: 'x' | 'y', op: '<' | '>' | '=', value: number): BirdCond => ({
  kind: 'cmp',
  a: { kind: 'pos', xy },
  op,
  b: { kind: 'num', value },
});
const and = (a: BirdCond, b: BirdCond): BirdCond => ({ kind: 'and', a, b });
const iff = (cond: BirdCond, then: BirdOp[], otherwise: BirdOp[] = []): BirdOp => ({
  kind: 'if',
  cond,
  then,
  else: otherwise,
});

export const birdLevels: BirdLevel[] = [
  {
    id: 1,
    name: 'Alça, Fia!',
    concept: 'Ângulo',
    mission:
      'Estão todos na mesma diagonal. Aponte o relógio para essa linha. 0 vai para a direita, 90 para cima.',
    start: { x: 15, y: 85 },
    startAngle: 45,
    nest: { x: 85, y: 15 },
    worm: { x: 50, y: 50 },
    feathers: [
      { x: 30, y: 70 },
      { x: 60, y: 40 },
    ],
    walls: [],
    budget: 2,
    optimalBlocks: 1,
    hints: [
      'Abra o relógio do bloco “voar no ângulo” e ponha o ponteiro em 45.',
      'A minhoca e o ninho estão na mesma linha diagonal.',
      'Programa: voar no ângulo 45.',
    ],
    solution: [fly(45)],
    goals: {
      finish: 'Chegar no ninho',
      bonus: 'Pegar todas as penas',
      budget: 'Usar até 2 blocos',
    },
  },
  {
    id: 2,
    name: 'Com ou sem minhoca',
    concept: 'Se/senão',
    mission:
      'Sem a minhoca, cada passinho vai para a direita. Depois que pegar, cada passinho vai para cima, até o ninho.',
    start: { x: 12, y: 58 },
    startAngle: 0,
    nest: { x: 48, y: 18 },
    worm: { x: 48, y: 58 },
    feathers: [
      { x: 28, y: 58 },
      { x: 48, y: 38 },
    ],
    walls: [],
    budget: 5,
    optimalBlocks: 4,
    hints: [
      'Antes de pegar a minhoca, voe para a direita. Depois, para cima.',
      'Use “se não tem minhoca” com “senão”.',
      'Programa: se não tem minhoca { voar 0 } senão { voar 90 }.',
    ],
    solution: [iff(noWorm, [fly(0)], [fly(90)])],
    goals: {
      finish: 'Chegar no ninho',
      bonus: 'Pegar todas as penas',
      budget: 'Usar até 5 blocos',
    },
  },
  {
    id: 3,
    name: 'Desvie',
    concept: 'Se/senão',
    mission:
      'Primeiro, para a direita até a minhoca. Se subir antes, encosta no galho. Depois, suba até o ninho.',
    start: { x: 10, y: 80 },
    startAngle: 0,
    nest: { x: 50, y: 15 },
    worm: { x: 50, y: 80 },
    feathers: [
      { x: 30, y: 80 },
      { x: 50, y: 50 },
    ],
    walls: [{ x1: 0, y1: 60, x2: 35, y2: 60 }],
    budget: 5,
    optimalBlocks: 4,
    hints: [
      'Agora o ninho está acima. Para onde a Fia deve voar depois da minhoca?',
      'Use 90 para subir.',
      'Programa: se não tem minhoca { voar 0 } senão { voar 90 }.',
    ],
    solution: [iff(noWorm, [fly(0)], [fly(90)])],
    goals: {
      finish: 'Chegar no ninho',
      bonus: 'Pegar todas as penas',
      budget: 'Usar até 5 blocos',
    },
  },
  {
    id: 4,
    name: 'Canto do ninho',
    concept: 'Posição x',
    mission:
      'Desça na diagonal enquanto x for menor que 70. Depois dessa linha, voe para a direita até o ninho.',
    start: { x: 10, y: 20 },
    startAngle: 315,
    nest: { x: 90, y: 80 },
    worm: null,
    feathers: [
      { x: 40, y: 50 },
      { x: 80, y: 80 },
    ],
    walls: [{ x1: 55, y1: 0, x2: 55, y2: 60 }],
    guides: [{ axis: 'x', value: 70 }],
    budget: 8,
    optimalBlocks: 6,
    hints: [
      'O galho bloqueia o caminho. Use a posição x para decidir a hora de virar.',
      'Enquanto x < 70, voe 315; depois voe 0.',
      'Programa: se x < 70 { voar 315 } senão { voar 0 }.',
    ],
    solution: [iff(cmp('x', '<', 70), [fly(315)], [fly(0)])],
    goals: {
      finish: 'Chegar no ninho',
      bonus: 'Pegar todas as penas',
      budget: 'Usar até 8 blocos',
    },
  },
  {
    id: 5,
    name: 'Onde estou?',
    concept: 'Posição y',
    mission: 'Desça enquanto y for menor que 55. Abaixo dessa linha, voe para a direita até o ninho.',
    start: { x: 10, y: 10 },
    startAngle: 270,
    nest: { x: 80, y: 55 },
    worm: null,
    feathers: [
      { x: 10, y: 30 },
      { x: 40, y: 55 },
    ],
    walls: [{ x1: 50, y1: 0, x2: 50, y2: 45 }],
    guides: [{ axis: 'y', value: 55 }],
    budget: 8,
    optimalBlocks: 6,
    hints: [
      'O galho é na vertical. Desça até passar por baixo dele.',
      'Enquanto y < 55, voe 270; depois voe 0.',
      'Programa: se y < 55 { voar 270 } senão { voar 0 }.',
    ],
    solution: [iff(cmp('y', '<', 55), [fly(270)], [fly(0)])],
    goals: {
      finish: 'Chegar no ninho',
      bonus: 'Pegar todas as penas',
      budget: 'Usar até 8 blocos',
    },
  },
  {
    id: 6,
    name: 'Escolhas',
    concept: 'Lógica “e”',
    mission:
      'No canto, desça na diagonal e pegue a minhoca. Depois de 35, voe para a direita, por cima do galho. Depois de x = 65, volte à diagonal até o ninho.',
    start: { x: 10, y: 10 },
    startAngle: 315,
    nest: { x: 90, y: 60 },
    worm: { x: 30, y: 30 },
    feathers: [
      { x: 20, y: 20 },
      { x: 50, y: 35 },
      { x: 75, y: 45 },
    ],
    walls: [{ x1: 42, y1: 42, x2: 58, y2: 58 }],
    guides: [
      { axis: 'x', value: 35 },
      { axis: 'y', value: 35 },
      { axis: 'x', value: 65 },
    ],
    budget: 15,
    optimalBlocks: 12,
    hints: [
      'Duas condições ao mesmo tempo: x e y.',
      'Use o bloco “e” para juntar x < 35 e y < 35.',
      'Programa: se x < 35 e y < 35 { voar 315 } senão { se x < 65 { voar 0 } senão { voar 315 } }.',
    ],
    solution: [
      iff(and(cmp('x', '<', 35), cmp('y', '<', 35)), [fly(315)], [iff(cmp('x', '<', 65), [fly(0)], [fly(315)])]),
    ],
    goals: {
      finish: 'Chegar no ninho',
      bonus: 'Pegar todas as penas',
      budget: 'Usar até 15 blocos',
    },
  },
  {
    id: 7,
    name: 'Coordenadas',
    concept: 'Posição y',
    mission:
      'Desça no vão da esquerda até a minhoca, enquanto y for menor que 70. Depois, voe para a direita até o ninho.',
    start: { x: 10, y: 20 },
    startAngle: 270,
    nest: { x: 85, y: 70 },
    worm: { x: 10, y: 70 },
    feathers: [
      { x: 10, y: 45 },
      { x: 50, y: 70 },
    ],
    walls: [{ x1: 30, y1: 45, x2: 100, y2: 45 }],
    guides: [{ axis: 'y', value: 70 }],
    budget: 8,
    optimalBlocks: 6,
    hints: [
      'A Fia precisa descer até a altura da minhoca.',
      'Use a posição y para trocar de direção.',
      'Programa: se y < 70 { voar 270 } senão { voar 0 }.',
    ],
    solution: [iff(cmp('y', '<', 70), [fly(270)], [fly(0)])],
    goals: {
      finish: 'Chegar no ninho',
      bonus: 'Pegar todas as penas',
      budget: 'Usar até 8 blocos',
    },
  },
  {
    id: 8,
    name: 'Por baixo do galho',
    concept: 'Se/senão',
    mission:
      'Desça na diagonal até a minhoca. Depois, suba na diagonal até o ninho, passando por baixo do galho.',
    start: { x: 10, y: 10 },
    startAngle: 315,
    nest: { x: 85, y: 15 },
    worm: { x: 50, y: 50 },
    feathers: [
      { x: 30, y: 30 },
      { x: 70, y: 30 },
    ],
    walls: [{ x1: 60, y1: 0, x2: 60, y2: 30 }],
    budget: 6,
    optimalBlocks: 4,
    hints: [
      'Desça na diagonal até a minhoca. Depois, suba na diagonal.',
      'Use “se não tem minhoca” com “senão”.',
      'Programa: se não tem minhoca { voar 315 } senão { voar 45 }.',
    ],
    solution: [iff(noWorm, [fly(315)], [fly(45)])],
    goals: {
      finish: 'Chegar no ninho',
      bonus: 'Pegar todas as penas',
      budget: 'Usar até 10 blocos',
    },
  },
  {
    id: 9,
    name: 'Maior ou menor',
    concept: 'Comparações',
    mission:
      'Desça na diagonal até x passar de 40. Depois, para a direita, por cima do galho, até x = 70. Então volte à diagonal até o ninho.',
    start: { x: 10, y: 10 },
    startAngle: 315,
    nest: { x: 85, y: 55 },
    worm: { x: 30, y: 30 },
    feathers: [
      { x: 20, y: 20 },
      { x: 55, y: 40 },
      { x: 75, y: 45 },
    ],
    walls: [{ x1: 47, y1: 47, x2: 67, y2: 67 }],
    guides: [
      { axis: 'x', value: 40 },
      { axis: 'x', value: 70 },
    ],
    budget: 16,
    optimalBlocks: 14,
    hints: [
      'Três etapas: pegar a minhoca, contornar o galho e descer até o ninho.',
      'Use x < 40, depois x < 70.',
      'Programa: se não tem minhoca { voar 315 } senão { se x < 40 { voar 315 } senão { se x < 70 { voar 0 } senão { voar 315 } } }.',
    ],
    solution: [
      iff(noWorm, [fly(315)], [
        iff(cmp('x', '<', 40), [fly(315)], [iff(cmp('x', '<', 70), [fly(0)], [fly(315)])]),
      ]),
    ],
    goals: {
      finish: 'Chegar no ninho',
      bonus: 'Pegar todas as penas',
      budget: 'Usar até 16 blocos',
    },
  },
  {
    id: 10,
    name: 'Voo final',
    concept: 'Algoritmo',
    mission:
      'Para a direita até a minhoca. Desça até y = 70, ao lado do galho. Atravesse até x = 80 e desça até o ninho.',
    start: { x: 10, y: 10 },
    startAngle: 0,
    nest: { x: 80, y: 85 },
    worm: { x: 40, y: 10 },
    feathers: [
      { x: 25, y: 10 },
      { x: 40, y: 40 },
      { x: 70, y: 70 },
    ],
    walls: [{ x1: 60, y1: 0, x2: 60, y2: 60 }],
    guides: [
      { axis: 'y', value: 70 },
      { axis: 'x', value: 80 },
    ],
    budget: 16,
    optimalBlocks: 14,
    hints: [
      'Voo final: pegue a minhoca, desça, atravesse e desça de novo.',
      'Combine não tem minhoca, y < 70 e x < 80.',
      'Programa: se não tem minhoca { voar 0 } senão { se y < 70 { voar 270 } senão { se x < 80 { voar 0 } senão { voar 270 } } }.',
    ],
    solution: [
      iff(noWorm, [fly(0)], [
        iff(cmp('y', '<', 70), [fly(270)], [iff(cmp('x', '<', 80), [fly(0)], [fly(270)])]),
      ]),
    ],
    goals: {
      finish: 'Chegar no ninho',
      bonus: 'Pegar todas as penas',
      budget: 'Usar até 16 blocos',
    },
  },
];

export const birdTotalStars = birdLevels.length * 3;
