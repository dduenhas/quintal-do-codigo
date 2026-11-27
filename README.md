# Quintal do Código

Um jogo de blocos para crianças. O Bino atravessa o labirinto até a casinha. A Fia voa até o ninho. A casca é de quintal — papel, barro e mato — e o miolo é a sequência clássica do Blockly: primeiro o chão quadriculado, depois o céu.

![Início do Quintal do Código, com o labirinto do Bino e o voo da Fia](docs/imagens/inicio.png)

## Por que estas duas fases

Programar em blocos tira o erro de ortografia do caminho. A peça só encaixa onde faz sentido, então a criança olha para a ideia: o que acontece primeiro, o que se repete, o que depende de uma pergunta. É o espírito do construcionismo de Seymour Papert e do “chão baixo” de Mitchel Resnick: dá para começar sem saber ler um programa, e o mesmo gesto cresce até uma decisão com dois ramos.

A ordem não é enfeite. O labirinto é concreto. Cada bloco é um passo que se vê. O pássaro pede o que o chão já não mostra: um ângulo, um lugar no plano, uma frase que pode ser verdadeira ou falsa. Quem atravessa as duas fases sai da receita e chega na lógica.

![Do labirinto do Bino ao voo da Fia: sequência, giro, laço e condição, depois ângulo, se/senão, posição e lógica](docs/imagens/duas-fases.png)

O exemplo oficial da habilidade **EF02CO02**, no [Complemento de Computação à BNCC](https://www.gov.br/mec/pt-br/media/bncc-computacao-na-educacao-basica.pdf), é quase o Bino: andar um passo várias vezes, virar à esquerda, andar de novo. O jogo só dá a esse exemplo um quintal e uma joaninha.

Não existe um documento à parte chamado “BNCC Tecnologia”. O complemento organiza a computação em três eixos: Pensamento Computacional, Mundo Digital e Cultura Digital. O Quintal fica no primeiro.

![O Quintal cobre o Pensamento Computacional. Mundo Digital e Cultura Digital ficam de fora](docs/imagens/eixos.png)

## Como o jogo funciona

No labirinto, a criança monta o caminho. No começo, um bloco é um passo. Mais adiante, o “repita” e o “se” olham a cerca antes de agir.

![Fase Primeiro passo: o Bino, a gota e a casinha, com o bloco avançar](docs/imagens/bino.png)

![Fase Olha o caminho: repetir para sempre e virar se houver caminho à esquerda](docs/imagens/bino-condicao.png)

No voo, o programa não é uma lista de viagens. É uma regra que o jogo repete sozinho. Cada “voar no ângulo” é um passinho. O “se” escolhe a direção daquele instante. Sem a minhoca, o ninho não conta. A pena é a estrela extra. O galho, ou a borda do céu, para o voo.

![A regra do voo: olhar o mundo, escolher o ângulo, dar um passinho e voltar ao começo](docs/imagens/regra-do-voo.png)

O relógio do bloco é o mesmo gesto do Blockly: o ponteiro se arrasta, as setas mudam de 15 em 15, **0 vai para a direita** e **90 vai para cima**.

![Relógio do bloco voar no ângulo, com o ponteiro em 45 graus e a Fia na diagonal do ninho](docs/imagens/fia-relogio.png)

Cada fase diz o caminho daquela fase. Na fase “Com ou sem minhoca”, a minhoca fica na altura da Fia e o ninho fica acima: sem a minhoca, o passinho vai para a direita; depois que pegar, o passinho vai para cima.

![Fase Com ou sem minhoca, com a minhoca à direita e o ninho acima](docs/imagens/fia-caminho.png)

Quando a decisão usa um número, uma linha tracejada marca esse número no céu. A direção continua sendo a escolha da criança.

![Fase Canto do ninho, com o galho e a linha x = 70](docs/imagens/fia-linha.png)

## O que cada fase treina

Códigos abaixo são os do complemento. A frase é o que a fase pede, não a cópia do texto legal. O mesmo mapa está no capelo, dentro do jogo, para quem está ao lado da criança.

![Capelo Por que este quintal, com a sequência do Blockly e as habilidades do Bino](docs/imagens/capelo.png)

**Labirinto do Bino**

- Fase 1, sequência. **EF01CO02** e **EF01CO03**: seguir passos e chamar essa sequência de algoritmo.
- Fase 2, giro. **EF02CO02**: instrução precisa de avançar e virar.
- Fases 3 a 5, laço. **EF02CO02** e, quando a repetição depende do caminho, **EF03CO02**.
- Fases 6 a 8, condição. **EF03CO01** (verdadeiro ou falso) e **EF03CO02** (repetir enquanto a condição vale).
- Fases 9 e 10, se/senão e o algoritmo inteiro. **EF05CO04** (escolha condicional) e **EF03CO03** (decompor o trajeto).

**Voo da Fia**

- Fase 1, ângulo. A Computação não tem uma habilidade com esse nome. O voo em diagonal é a tartaruga do Logo e prepara **EF04CO01**, a posição por coordenadas.
- Fases 2, 3 e 10, se/senão. **EF05CO04**.
- Fases 4, 5 e 7, posição x e y. **EF04CO01**.
- Fase 6, o “e”. **EF05CO03**: as duas frases precisam ser verdadeiras.
- Fase 8, a negação (“não tem minhoca”). **EF03CO01**.
- Fase 9, comparações. **EF03CO01**: comparar produz verdadeiro ou falso.

## O que o jogo não é

Não cobre os 141 itens do complemento. Mundo Digital e Cultura Digital — máquina, rede, autoria, fonte, ética dos dados — não cabem numa fase de labirinto, e o jogo não finge que cobre. Não avalia o aluno e não substitui o professor.

![Três estrelas: chegou, bônus e orçamento. Nenhuma delas é nota](docs/imagens/estrelas.png)

As três estrelas dizem se chegou, se pegou o bônus e se o programa coube no orçamento. É devolutiva, não nota.

## Abrir

É preciso Node 20.19 ou mais novo.

```bash
npm install
npm run dev
```
