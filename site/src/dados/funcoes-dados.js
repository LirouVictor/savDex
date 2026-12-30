// O guia de funções: o que cada uma resolve num time, uma jogada de exemplo e os jeitos de cumpri-la. Só dados, em
// português; o inglês e o espanhol ficam em funcoes-textos.json. Quem monta a página é funcoes.js, e quem decide a função de
// cada Pokémon, pelas estatísticas do Smogon, é funcoes-regras.js.
//
// `cena`: [da geração, até a geração, três passos [Pokémon, título, frase, golpe que ele usa]]. test/funcoes.test.js confere
// se todos existem e aprendem o golpe em cada geração mostrada.
// `jeitos`: [título, frase, opções que contam (ids de funcoes-regras.js), da geração]; os exemplos saem das estatísticas.
// `sinais`: quando o time precisa dela. Neles e em `cuidado`, a frase pode vir com a primeira geração: [frase, da geração].

import { PREPARO, PREPARO_LENTO, PRIORIDADE } from './funcoes-regras.js';

const FISICO = ['swordsdance', 'bellydrum', 'bulkup', 'curse', 'coil', 'victorydance'], ESPECIAL = ['nastyplot', 'calmmind', 'tailglow', 'growth', 'torchsong'];
const COM_SPEED = Object.keys({ ...PREPARO, ...PREPARO_LENTO }).filter(k => !FISICO.includes(k) && !ESPECIAL.includes(k));

/** Na ordem da lista. `mostra` = os três do cartão; `problema` = o que a pessoa sente quando ela falta. */
export default [
  { id: 'revenge-killer', nome: 'Revenge killer', icone: 'alvo', g: 3, mostra: ['Scizor', 'Rillaboom', 'Dragonite'],
    problema: 'Um adversário rápido derruba todo mundo e eu não consigo parar.',
    resumo: 'Entra depois que um aliado cai e derruba o adversário que ficou, antes que ele ataque de novo.',
    cena: [
      [5, 9, [['Kyurem', 'Seu Pokémon caiu', 'O Kyurem do adversário derrubou um dos seus, mas ficou com pouco HP.'], ['Scizor', 'Entra o Scizor', 'Como o seu caiu, ele entra sem levar golpe. O Kyurem é mais rápido: 95 de Speed contra 65.'], ['Scizor', 'Ele age antes', 'Bullet Punch tem prioridade, e Kyurem é fraco contra Steel. Ele cai sem atacar.', 'Bullet Punch']]],
      [4, 4, [['Aerodactyl', 'Seu Pokémon caiu', 'O Aerodactyl do adversário derrubou um dos seus, mas ficou com pouco HP.'], ['Scizor', 'Entra o Scizor', 'Como o seu caiu, ele entra sem levar golpe. O Aerodactyl é mais rápido: 130 de Speed contra 65.'], ['Scizor', 'Ele age antes', 'Bullet Punch tem prioridade, e Aerodactyl é fraco contra Steel. Ele cai sem atacar.', 'Bullet Punch']]],
      [3, 3, [['Houndoom', 'Seu Pokémon caiu', 'O Houndoom do adversário derrubou um dos seus, mas ficou com pouco HP.'], ['Breloom', 'Entra o Breloom', 'Como o seu caiu, ele entra sem levar golpe. O Houndoom é mais rápido: 95 de Speed contra 70.'], ['Breloom', 'Ele age antes', 'Mach Punch tem prioridade, e Houndoom é fraco contra Fighting. Ele cai sem atacar.', 'Mach Punch']]],
    ],
    jeitos: [['Golpe de prioridade', 'Age antes, mesmo sendo lento.', Object.keys(PRIORIDADE)], ['Choice Scarf', 'Speed 1,5×, mas só usa um golpe até sair.', ['choicescarf'], 4], ['Speed alta', 'Já é mais rápido que quase todos.', ['speed']]],
    sinais: ['Um adversário que aumentou os stats costuma vencer sozinho.', 'Quase todos os seus são lentos.'],
    cuidado: ['Não basta só ele: alguém precisa ferir o adversário antes.'] },

  { id: 'wallbreaker', nome: 'Wallbreaker', icone: 'martelo', g: 3, mostra: ['Weavile', 'Rillaboom', 'Medicham Mega'],
    problema: 'Meus golpes não fazem nada em quem defende bem.',
    resumo: 'Bate tão forte que abre buraco até em quem foi feito para aguentar.',
    cena: [[3, 9, [['Blissey', 'Um wall trava seu time', 'A Blissey do adversário se cura mais rápido do que você causa dano.', 'Soft-Boiled'], ['Heracross', 'Entra o Heracross', 'Ele segura uma Choice Band: Attack 1,5×, mas preso a um golpe até sair.'], ['Heracross', 'O muro cai', 'Blissey tem só 10 de Defense e é fraca contra Fighting. Ou ela sai, ou cai.', 'Brick Break']]]],
    jeitos: [['Choice Band', 'Attack 1,5×, mas só usa um golpe até sair.', ['choiceband']], ['Choice Specs', 'Sp. Atk 1,5×, mas só usa um golpe até sair.', ['choicespecs'], 4], ['Life Orb', 'Dano 1,3×, com liberdade para trocar de golpe.', ['lifeorb'], 4], ['Attack dobrado', 'A habilidade ou o item dobra a força dele.', ['hugepower', 'purepower', 'thickclub', 'lightball']]],
    sinais: ['Um só Pokémon defensivo segura o seu time inteiro.', 'O adversário se cura mais do que você fere.'],
    cuidado: ['Ele costuma ser lento ou frágil: ponha em campo sem levar golpe, com um pivô ou depois de uma queda.'] },

  { id: 'sweeper', nome: 'Sweeper', icone: 'alta', g: 3, mostra: ['Dragonite', 'Volcarona', 'Ceruledge'],
    problema: 'Chego ao fim da luta e não consigo fechar.',
    resumo: 'Aumenta os próprios stats e derruba vários adversários seguidos.',
    cena: [[3, 9, [['Zapdos', 'O caminho abriu', 'O Zapdos do adversário caiu. Era o único com golpes Electric.'], ['Gyarados', 'Entra o Gyarados', 'Ele usa Dragon Dance diante de quem não o ameaça: sobe Attack e Speed.', 'Dragon Dance'], ['Gyarados', 'Um atrás do outro', 'Mais forte e mais rápido, ele ataca antes e derruba quem entrar.']]]],
    jeitos: [['Sobe o Attack', 'Bate mais forte com golpes físicos.', FISICO], ['Sobe o Sp. Atk', 'Bate mais forte com golpes especiais.', ESPECIAL], ['Sobe também a Speed', 'Fica mais forte e passa a agir antes, ou só mais rápido.', COM_SPEED]],
    sinais: ['Você fere todo mundo, mas ninguém do outro lado cai.', 'As lutas se arrastam até você perder no cansaço.'],
    cuidado: ['Enquanto sobe os stats ele não ataca: escolha a hora, contra quem não o ameaça.'] },

  { id: 'tank', nome: 'Tank', icone: 'escudo', g: 3, mostra: ['Melmetal', 'Kingambit', 'Scizor'],
    problema: 'Quem bate forte no meu time cai no primeiro golpe.',
    resumo: 'Aguenta um golpe e devolve um dano forte.',
    cena: [[3, 9, [['Tyranitar', 'O adversário ataca', 'O Tyranitar dele usa Rock Slide no seu Swampert.', 'Rock Slide'], ['Swampert', 'Swampert aguenta', 'Ele resiste a Rock, e os EVs em HP ajudam. Perde pouco.'], ['Swampert', 'E devolve', 'Earthquake acerta Tyranitar com o dobro do dano. A troca de golpes foi boa para você.', 'Earthquake']]]],
    jeitos: [['EVs em HP e ataque', 'Troca a Speed por resistência.', ['evs']], ['Assault Vest', 'Sp. Def 1,5×, mas só usa golpes que causam dano.', ['assaultvest'], 6]],
    sinais: ['Seus atacantes caem antes de atacar duas vezes.', 'Ninguém consegue entrar levando um golpe.'],
    cuidado: ['Sem cura própria, cada entrada o desgasta. Não é para segurar a luta toda.'] },

  { id: 'wall', nome: 'Wall', icone: 'muro', g: 3, mostra: ['Toxapex', 'Corviknight', 'Clodsire'],
    problema: 'Não tenho para quem trocar quando a coisa aperta.',
    resumo: 'Quase não causa dano: existe para aguentar golpes e se curar.',
    cena: [[3, 9, [['Zapdos', 'Um atacante ameaça', 'O Zapdos do adversário vai usar Thunderbolt em quem estiver em campo.', 'Thunderbolt'], ['Blissey', 'Entra a Blissey', 'Com 255 de HP e 135 de Sp. Def, ela perde pouco.'], ['Blissey', 'E se cura', 'Soft-Boiled recupera metade do HP. O Zapdos gasta os golpes e não passa.', 'Soft-Boiled']]]],
    jeitos: [['Segura golpes físicos', 'Os EVs vão mais para a Defense.', ['evs-def']], ['Segura golpes especiais', 'Os EVs vão mais para a Sp. Def.', ['evs-spd']]],
    sinais: ['Um mesmo atacante fere todos os seus.', 'Toda troca sua custa um Pokémon.'],
    cuidado: ['Ele não vence sozinho: diante de um wall, o adversário tem tempo de aumentar os stats.'] },

  { id: 'poe-armadilhas', nome: 'Põe armadilhas', icone: 'espinhos', g: 3, mostra: ['Ting-Lu', 'Garchomp', 'Iron Treads'],
    problema: 'O adversário troca à vontade e não paga por isso.',
    resumo: 'Deixa no campo do adversário algo que fere ou atrapalha quem entra.',
    cena: [
      [4, 9, [['Garchomp', 'Garchomp prepara o campo', 'Ele usa Stealth Rock uma vez, no começo da luta.', 'Stealth Rock'], ['Charizard', 'O adversário troca', 'Entra o Charizard, muito fraco contra Rock, e perde metade do HP na hora.'], ['Garchomp', 'Toda troca custa', 'Quem entra perde HP, e fica mais fácil derrubar cada um depois.']]],
      [3, 3, [['Skarmory', 'Skarmory prepara o campo', 'Ele usa Spikes até três vezes, no começo da luta.', 'Spikes'], ['Metagross', 'O adversário troca', 'Entra o Metagross, que pisa no chão, e perde HP na hora.'], ['Skarmory', 'Toda troca custa', 'Quem entra perde HP, e fica mais fácil derrubar cada um depois.']]],
    ],
    jeitos: [['Stealth Rock', 'Fere quem entra, e mais ainda quem é fraco contra Rock.', ['stealthrock', 'stoneaxe'], 4], ['Spikes', 'Fere quem entra pisando no chão. Acumula até três vezes.', ['spikes', 'ceaselessedge']], ['Toxic Spikes', 'Envenena quem entra pisando no chão.', ['toxicspikes'], 4], ['Sticky Web', 'Baixa a Speed de quem entra pisando no chão.', ['stickyweb'], 6]],
    sinais: ['O adversário sempre sai antes de levar o golpe forte.', 'Falta pouco para seus golpes derrubarem de uma vez.'],
    cuidado: ['O adversário pode limpar o campo com Rapid Spin.', ['Quem segura Heavy-Duty Boots não sofre com elas.', 8]] },

  { id: 'tira-armadilhas', nome: 'Tira armadilhas', icone: 'vento', g: 3, mostra: ['Great Tusk', 'Corviknight', 'Excadrill'],
    problema: 'Perco HP toda vez que troco de Pokémon.',
    resumo: 'Limpa as armadilhas do seu lado do campo, para o time voltar a trocar à vontade.',
    cena: [[3, 9, [['Arcanine', 'Trocar está caro', 'Há armadilhas do seu lado. Toda vez que o Arcanine entra, ele perde HP.'], ['Tentacruel', 'Entra o Tentacruel', 'Rapid Spin acerta o adversário e limpa o seu lado.', 'Rapid Spin'], ['Arcanine', 'Troca livre', 'O Arcanine volta a entrar sem perder nada.']]]],
    jeitos: [['Rapid Spin', 'Causa dano e limpa só o seu lado.', ['rapidspin']], ['Defog', 'Limpa os dois lados, até as armadilhas que você pôs.', ['defog'], 6], ['Outros golpes', 'Limpam ou devolvem as armadilhas e ainda fazem algo a mais.', ['mortalspin', 'courtchange', 'tidyup'], 8]],
    sinais: ['Seu time troca muito.', ['Você tem Pokémon fracos contra Rock, como Fire, Flying, Ice ou Bug.', 4]],
    cuidado: ['Rapid Spin não funciona contra Ghost: o adversário pode trocar para um e impedir a limpeza.'] },

  { id: 'pivo', nome: 'Pivô', icone: 'trocar', g: 4, mostra: ['Alomomola', 'Landorus Therian', 'Slowking Galar'],
    problema: 'Toda troca minha custa um golpe de graça.',
    resumo: 'Ataca e sai no mesmo turno, trazendo o aliado certo para o campo.',
    cena: [[4, 9, [['Tyranitar', 'O adversário vai trocar', 'Seu Scizor ameaça o Tyranitar dele, que deve sair.'], ['Scizor', 'Scizor usa U-turn', 'O golpe acerta quem entrou, um Skarmory, e o Scizor volta para o time.', 'U-turn'], ['Magnezone', 'Entra quem vence', 'Você já viu o Skarmory antes de escolher. Magnezone o acerta com golpes Electric.']]]],
    jeitos: [['U-turn', 'Golpe físico do tipo Bug.', ['uturn']], ['Volt Switch', 'Golpe especial do tipo Electric.', ['voltswitch'], 5], ['Outros golpes', 'Trocam e ainda fazem algo a mais, como baixar o ataque ou pôr neve.', ['flipturn', 'partingshot', 'teleport', 'chillyreception'], 8]],
    sinais: ['Seus atacantes são frágeis e não conseguem entrar.', 'Você vive adivinhando a troca do adversário.'],
    cuidado: [['Volt Switch não funciona contra Ground, e aí ninguém troca.', 5], 'Cada entrada custa HP: com armadilhas do seu lado, ele se desgasta rápido.'] },

  { id: 'suporte', nome: 'Suporte', icone: 'ajuda', g: 3, mostra: ['Sableye Mega', 'Alomomola', 'Ting-Lu'],
    problema: 'Meus atacantes precisam de ajuda para durar.',
    resumo: 'Trabalha para os outros: cura aliados, espalha status ou atrapalha o adversário.',
    cena: [[3, 9, [['Salamence', 'Seu atacante está ferido', 'O Salamence ainda pode vencer a luta, mas está com pouco HP.'], ['Vaporeon', 'Vaporeon usa Wish', 'A cura não vem na hora: chega no fim do próximo turno.', 'Wish'], ['Salamence', 'Troca no tempo certo', 'O Salamence entra, e é ele quem recebe a cura.']]]],
    jeitos: [['Cura o time', 'Recupera HP ou tira o status dos aliados.', ['wish', 'healbell', 'aromatherapy', 'healingwish', 'lunardance']], ['Espalha status', 'Queima, paralisa ou faz dormir.', ['willowisp', 'thunderwave', 'stunspore', 'glare', 'nuzzle', 'spore', 'sleeppowder', 'hypnosis', 'lovelykiss', 'yawn']], ['Atrapalha', 'Impede ou desfaz o plano do adversário.', ['taunt', 'encore', 'haze', 'whirlwind', 'roar', 'memento']], ['Telas', 'Cortam o dano que o seu lado recebe.', ['reflect', 'lightscreen', 'auroraveil']]],
    sinais: ['Seus melhores atacantes chegam ao fim da luta quase sem HP.', 'Você não tem como parar quem aumenta os stats.'],
    cuidado: ['Taunt impede quase tudo o que ele faz: não dependa só dele.'] },
];
