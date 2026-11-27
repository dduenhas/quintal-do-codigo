export interface SkillLink {
  where: string;
  codes: string;
  note: string;
}

export const pedagogyLead =
  'O Quintal segue a sequência clássica do Blockly: primeiro o labirinto, depois o pássaro. O Bino ensina a encadear passos, girar, repetir e decidir. A Fia sai do chão quadriculado e voa com ângulo, coordenada e lógica. Os blocos encaixam, então a criança pensa no caminho em vez de lutar com a escrita do código.';

export const skillLinks: SkillLink[] = [
  {
    where: 'Bino 1 · Sequência',
    codes: 'EF01CO02 · EF01CO03',
    note: 'Seguir uma sequência de passos e dar a ela o nome de algoritmo.',
  },
  {
    where: 'Bino 2 · Giro',
    codes: 'EF02CO02',
    note: 'Instrução precisa: avançar e virar, como no exemplo oficial dessa habilidade.',
  },
  {
    where: 'Bino 3 a 5 · Laço',
    codes: 'EF02CO02 · EF03CO02',
    note: 'Repetir um número de ideias. Quando a repetição depende do caminho, entra a condição.',
  },
  {
    where: 'Bino 6 a 8 · Condição',
    codes: 'EF03CO01 · EF03CO02',
    note: 'Olhar o caminho e obter verdadeiro ou falso antes de agir.',
  },
  {
    where: 'Bino 9 e 10 · Se/senão e algoritmo',
    codes: 'EF05CO04 · EF03CO03',
    note: 'Escolher um ramo ou outro e quebrar o trajeto em partes.',
  },
  {
    where: 'Fia 1 · Ângulo',
    codes: 'prepara EF04CO01',
    note: 'A Computação não tem uma habilidade chamada ângulo. O voo em diagonal é a tartaruga do Logo e prepara a posição por coordenadas.',
  },
  {
    where: 'Fia 2, 3 e 10 · Se/senão',
    codes: 'EF05CO04',
    note: 'Seleção condicional: um caminho se a frase for verdadeira, outro se for falsa.',
  },
  {
    where: 'Fia 4, 5 e 7 · Posição',
    codes: 'EF04CO01',
    note: 'Ler o lugar da Fia em x e y, como uma coordenada.',
  },
  {
    where: 'Fia 6 · E',
    codes: 'EF05CO03',
    note: 'Juntar duas frases com “e”: as duas precisam ser verdadeiras.',
  },
  {
    where: 'Fia 8 · Negação',
    codes: 'EF03CO01',
    note: 'Negar um fato, como “não tem minhoca”, e escolher o outro caminho.',
  },
  {
    where: 'Fia 9 · Comparações',
    codes: 'EF03CO01',
    note: 'Comparar um número e receber verdadeiro ou falso.',
  },
];

export const pedagogyLimit =
  'O complemento à BNCC organiza a Computação em Pensamento Computacional, Mundo Digital e Cultura Digital. O Quintal trabalha o primeiro eixo, nos anos iniciais. Não cobre os 141 itens do complemento, não dá nota e não substitui o professor. A estrela diz se o caminho chegou, se o bônus foi pego e se o programa coube no orçamento. É devolutiva, não avaliação.';
