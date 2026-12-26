// Descrições de itens em português, por nome de item. Completa textos-pt.js, que traduz as frases que se repetem.
//
// Resumem para que o item serve, em vez de traduzir ao pé da letra o texto de vitrine do jogo. Cada linha é
// "descrição | itens". Item que ganhar outro texto na fonte continua com esta descrição: confira ao rodar o gerador.

const LINHAS = `
Troca a habilidade do Pokémon pela oculta. | Ability Patch
Ativa à força a habilidade de um Pokémon aliado. | Ability Urge
Bola oficial da academia, para jogar no piquenique. | Academy Ball
Garrafa térmica da academia, para piqueniques. | Academy Bottle
Copo oficial da academia, para piqueniques. | Academy Cup
Toalha de mesa oficial da academia, para piqueniques. | Academy Tablecloth
Mais fácil de manobrar que a Mach Bike e pula por cima de trilhos. | Acro Bike
Traz informações básicas sobre o jogo. | Adventure Guide
Dá 2 Berries a mais, aumenta a chance de mutação das Berries e faz a terra secar em 4 horas. | Amaze Mulch
Segurando: dobra o dinheiro ganho na batalha. Não acumula com Luck Incense. | Amulet Coin
Guarda Apricorns. | Apricorn Box
Permite montar no Kyogre na Cave of Origin. | Aqua Suit
Passe para a Isle of Armor. Mostre à equipe da estação de Wedgehurst. | Armor Pass
Minério raro da Isle of Armor. Pode ser entregue a um colecionador da ilha. | Armorite Ore
Dá acesso à Birth Island e ao Deoxys. | AuroraTicket
Permite entrar no Hall of Origin. Nunca foi distribuído. | Azure Flute
Toalha de mesa em preto e branco com Pokémon na grama alta, para piqueniques. | B&W Grass Tablecloth
Venda ao Hungry Maid por 25.000 Pokédollars. | Balm Mushroom
Copo leve e que empilha, para piqueniques. | Barred Cup, Diamond Pattern Cup, Fire Pattern Cup
HeartGold e SoulSilver: chave do túnel sob Goldenrod City. Geração 3: chave de New Mauville. | Basement Key
Toalha de mesa chamativa, para piqueniques. | Battle Tablecloth
Pedaço de vidro colorido arredondado pelas ondas. Só colecionável. | Beach Glass
Permite plantar Berries em qualquer lugar. | Berry Pots
Guarda Berries. | Berry Pouch
Serve para andar mais rápido. | Bicycle
Broto de bambu grande e raro, valorizado por quem gosta de boa comida. | Big Bamboo Shoot
FireRed e LeafGreen: troque para reaprender golpes de nível. Venda por 2.500 Pokédollars, ou ao Hungry Maid por 5.000. | Big Mushroom
Pepita grande de ouro puro. | Big Nugget
Venda por 3.750 Pokédollars, ou ao Ore Collector por 7.500. | Big Pearl
Quem segura recupera 1,3× mais PS com golpes que drenam, Aqua Ring, Ingrain e Leech Seed. | Big Root
Troque por uma Bicycle na loja de bicicletas de Cerulean. | Bike Voucher
Condimento lendário de sabor amargo, para sanduíches. | Bitter Herba Mystica
Serve para fazer uma Heavy Ball. | Black Apricorn
Reduz pela metade a chance de encontrar Pokémon selvagens. | Black Flute
Pelo da crina de Spectrier, a montaria do King of Bountiful Harvests. | Black Mane Hair
Muda o Arceus para o tipo Normal quando usado em Legends: Arceus. | Blank Plate
Serve para fazer uma Lure Ball. | Blue Apricorn
Garrafa simples e fácil de levar, para piqueniques. | Blue Bottle, Pink Bottle, Yellow Bottle
Registra os pontos do programa da Buena. | Blue Card
Copo vendido junto com a garrafa da mesma cor, para piqueniques. | Blue Cup, Pink Cup, Yellow Cup
Prato para piqueniques. | Blue Dish, Green Dish, Orange Dish, Red Dish, White Dish, Yellow Dish
Palito de sanduíche com uma Poké Ball azul. | Blue Poké Ball Pick
Palito de sanduíche com uma Poké Ball verde. | Green Poké Ball Pick
Palito de sanduíche com uma Poké Ball vermelha. | Red Poké Ball Pick
Sem efeito. Pode ser trocado por itens ou golpes. | Blue Shard, Green Shard, Red Shard, Yellow Shard
Toalha de mesa lisa, para piqueniques. | Blue Tablecloth, Lilac Tablecloth, Mint Tablecloth, Peach Tablecloth, Pink Tablecloth, Yellow Tablecloth
Palito de sanduíche com uma bandeira azul. | Blue-Flag Pick
Palito de sanduíche com uma bandeira vermelha. | Red-Flag Pick
Palito de sanduíche em forma de flor, da cor do céu azul. | Blue-Sky Flower Pick
Palito de sanduíche em forma de flor, da cor do nascer do sol. | Sunrise Flower Pick
Palito de sanduíche em forma de flor, da cor do pôr do sol. | Sunset Flower Pick
Faz a terra secar em 4 horas. | Boost Mulch
A precisão dos golpes contra quem segura cai 20, numa escala de 255. | Bright Powder
Feito de titânio e não enferruja. Para piqueniques. | Bronze Bottle, Bronze Cup, Gold Bottle, Gold Cup, Silver Bottle, Silver Cup
Tudo o que é preciso para montar a barraca e cozinhar na Wild Area ou em um acampamento. | Camping Gear
HeartGold e SoulSilver: abre portas na Radio Tower. Geração 3: destranca as portas da Silph Co. | Card Key
Sementes para plantar. O tipo de cenoura depende do campo escolhido. | Carrot Seeds
Aumenta a chance de captura crítica. | Catching Charm
Pedrinha esbranquiçada achada na beira da estrada. Só colecionável. | Chalky Stone
Impede encontros selvagens de nível menor que o do primeiro Pokémon da equipe. | Cleanse Tag
HeartGold e SoulSilver: permite que as Kimono Girls chamem o Ho-Oh. Crystal: chama o Suicune à Tin Tower. | Clear Bell
Guarda moedas do Game Corner. | Coin Case
Acorda o Crustle que bloqueia o caminho na Seaside Cave. | Colress Machine
Venda ao Ore Collector por 60.000 Pokédollars. | Comet Shard
Roupa usada nos Pokémon Contests. | Contest Costume
Permite participar dos Pokémon Contests. | Contest Pass
O primeiro dos três cupons que dão um Pokétch. | Coupon 1
O segundo dos três cupons que dão um Pokétch. | Coupon 2
O último dos três cupons que dão um Pokétch. | Coupon 3
Passe para a Crown Tundra. Mostre à equipe da estação de Wedgehurst. | Crown Pass
Cristais do Crystal Pool, necessários para consertar uma máscara. | Crystal Cluster
Bola com visual de computador gamer, para jogar no piquenique. | Cyber Ball
As Berries demoram mais para crescer, mas a terra seca mais devagar. | Damp Mulch
Chama o Zekrom para a batalha final contra N. | Dark Stone
Conta quantas vezes o treinador ficou em primeiro lugar geral no Pokéathlon. | Data Card 01
Conta quantas vezes o treinador ficou em último lugar geral no Pokéathlon. | Data Card 02
Conta quantas vezes os Pokémon do treinador correram no Pokéathlon. | Data Card 03
Conta quantas vezes os Pokémon do treinador pularam no Pokéathlon. | Data Card 04
Mostra quantos pontos o treinador ganhou no Pokéathlon. | Data Card 11
Conta quantas vezes os Pokémon do treinador erraram no Pokéathlon. | Data Card 12
Conta quantas vezes os Pokémon do treinador derrotaram a si mesmos no Pokéathlon. | Data Card 13
Conta quantas vezes os Pokémon do treinador deram encontrões no Pokéathlon. | Data Card 14
Conta quantas vezes os Pokémon do treinador caíram no Pokéathlon. | Data Card 15
Conta quantas vezes o treinador ficou em primeiro lugar geral no Pokéathlon sem fio. | Data Card 19
Conta quantas vezes o treinador ficou em último lugar geral no Pokéathlon sem fio. | Data Card 20
Conta as vitórias do treinador somando todas as provas do Pokéathlon. | Data Card 21
Conta quantas vezes o treinador ficou em último, somando todas as provas do Pokéathlon. | Data Card 22
Conta quantas vezes o treinador trocou de Pokémon no Pokéathlon. | Data Card 23
Conta quantas vezes os Pokémon do treinador ganharam prêmios no Pokéathlon. | Data Card 25
Conta quantas vezes o treinador deu instruções aos Pokémon no Pokéathlon. | Data Card 26
Mostra o tempo total passado no Pokéathlon. | Data Card 27
Peças mecânicas para entregar ao Captain Stern. | Devon Goods
Permite que o Captain Stern parta em expedição. | Devon Parts
Permite ver Kecleon invisíveis. | Devon Scope
Equipamento que o jogador usa debaixo d'água. | Devon Scuba Gear
Garrafa pequena e leve, com copo e alça, para piqueniques. | Diamond Bottle, Polka-Dot Bottle, Striped Bottle
Toalha de mesa estampada, que repele água e manchas, para piqueniques. | Diamond Tablecloth, Polka-Dot Tablecloth, Striped Tablecloth
Aumenta a chance de golpe crítico na batalha. Aumenta a felicidade. | Dire Hit
Sobe 2 níveis a chance de golpe crítico na batalha. Só no Wonder Launcher. | Dire Hit 2
Sobe 3 níveis a chance de golpe crítico na batalha. Só no Wonder Launcher. | Dire Hit 3
Dá 50% de desconto em uma boutique. Uso único. | Discount Coupon
Funde o Kyurem com Reshiram ou Zekrom, ou os separa de novo. | DNA Splicers
Acha itens escondidos no campo. Também chamado de Itemfinder. | Dowsing Machine
Golpes do tipo Dragon têm 1,1× de poder. Faz Seadra evoluir em uma troca. | Dragon Scale
Devolva ao museu de Nacrene City. | Dragon Skull
Devolvido a Curtis ou Yancy em uma missão paralela. | Dropped Item
Pulseira com uma Wishing Star. Permite usar Dynamax em um Power Spot. | Dynamax Band
Sobe em 1 o nível de Dynamax do Pokémon. Quanto maior o nível, mais PS com Dynamax. | Dynamax Candy
Minério do Max Lair. Pode ser entregue a um colecionador na Crown Tundra. | Dynite Ore
Copo com um Pokémon, para piqueniques. | Eevee Cup, Pikachu Cup, Slowpoke Cup
Destranca o elevador do Lysandre Labs. | Elevator Key
Carta de recomendação necessária para participar do Gym Challenge. | Endorsement
SoulSilver: chama a Latias. HeartGold: chama o Latios. | Enigma Stone
Abre o quarto do Looker no motel da Route 8. | Enigmatic Card
Chama Latias ou Latios para um voo. | Eon Flute
Dá acesso à Southern Island e a Latias ou Latios. | Eon Ticket
Leva quem usa para a entrada da caverna. | Escape Rope
Segurando: impede a evolução por nível. | Everstone
Bola grande de exercício, que também serve de assento. Para piqueniques. | Exercise Ball
Dá uma quantidade muito pequena de Exp. | Exp. Candy XS
Dá uma quantidade pequena de Exp. | Exp. Candy S
Dá uma quantidade média de Exp. | Exp. Candy M
Dá uma quantidade grande de Exp. | Exp. Candy L
Dá uma quantidade muito grande de Exp. | Exp. Candy XL
Aumenta a Exp. que os seus Pokémon ganham. | Exp. Charm
Segurando: metade da Exp. da batalha é dividida entre os Pokémon que seguram este item. | Exp. Share
Permite visitar o Underground. | Explorer Kit
Registra informações sobre os personagens do jogo. | Fame Checker
Guarda acessórios de Pokémon para os Contests. | Fashion Case
Bola que voa rápido e reto, boa para Pokémon ágeis ou que voam alto. | Feather Ball
Permite organizar uma missão na Festival Plaza. | Festival Ticket
Permite pescar Pokémon. | Fishing Rod
Copo infantil, leve e que empilha, para piqueniques. | Flower Pattern Cup, Polka-Dot Cup, Striped Cup
Encerra uma batalha contra Pokémon selvagem. | Fluffy Tail, Poké Doll, Poké Toy
Quem segura tem cerca de 11,7% de chance de ficar com 1 PS ao levar um golpe que o derrotaria. | Focus Band
Com os PS cheios, quem segura sobrevive com pelo menos 1 PS a todos os acertos de um golpe. Uso único. | Focus Sash
Guarda os ingredientes durante a prova da Mallow. | Forage Bag
Zera todos os EVs do Pokémon. | Fresh-Start Mochi
Dá acesso ao Galactic HQ em Veilstone City. | Galactic Key
Galho de uma árvore da região de Galar. Serve para fazer um acessório para certo Pokémon. | Galarica Twig
Serve para ouvir as músicas da época do Game Boy. | GB Sounds
A versão final da Heavy Ball. Voa baixo e perto, mas funciona muito bem em um Pokémon que não percebeu você. | Gigaton Ball
Moeda que os Gimmighoul deixam cair e gostam de juntar. | Gimmighoul Coin
Aumenta a quantidade de Tera Shards ganhos nas Tera Raid Battles. | Glimmering Charm
Permite atravessar desertos com vento forte. | Go-Goggles
Folha dourada misteriosa. Ninguém achou ainda a árvore dela. | Gold Leaf
Palito de sanduíche dourado. | Gold Pick
Palito de sanduíche prateado. | Silver Pick
Dentadura do Safari Zone Warden. Troque por HM04 (Strength). | Gold Teeth
Berry que acalma muito o Pokémon que você tenta capturar. | Golden Nanab Berry
Berry que aumenta muito a chance de ganhar um item do Pokémon que você tenta capturar. | Golden Pinap Berry
Berry que acalma o Pokémon que você tenta capturar. | Silver Nanab Berry
Berry que aumenta a chance de ganhar um item do Pokémon que você tenta capturar. | Silver Pinap Berry
Serve para pescar Pokémon na água. | Good Rod, Old Rod, Super Rod
As Berries voltam a nascer mais vezes das plantas que morreram. | Gooey Mulch
Muda o Shaymin, se não estiver congelado, para a Sky Forme durante o dia. | Gracidea
Parte de uma missão paralela para ganhar o TM89. | Gram 1, Gram 2, Gram 3
Serve para fazer uma Friend Ball. | Green Apricorn
Só o Giratina pode segurar. Os golpes dele dos tipos Ghost e Dragon têm 1,2× de poder. | Griseous Orb
As Berries crescem mais rápido, mas a terra seca mais depressa. | Growth Mulch
Aparece no Café Warehouse aos domingos. Devolva ao cliente do Patrat na quinta-feira. | Grubby Hanky
Impede mudanças de stats por 5 turnos na batalha. Aumenta a felicidade. | Guard Spec.
Sem efeito. Pode ser trocado para reaprender golpes de nível. | Heart Scale
Palito de sanduíche em forma de espada de herói. | Heroic Sword Pick
Fones que permitem ajustar o volume de cada tipo de som. | Hi-tech Earbuds
Ensina Waterfall a um Pokémon compatível. HeartGold e SoulSilver: Whirlpool. Diamond, Pearl e Platinum: Defog. Gerações 3, 2 e 1: Flash. | HM05
Ensina Dive a um Pokémon compatível. Gerações 4 e 3: Rock Smash. Geração 2: Whirlpool. | HM06
Ensina um golpe a um Pokémon compatível. Gerações 4, 3 e 2: Waterfall. | HM07
Ensina um golpe a um Pokémon compatível. Geração 4: Rock Climb. Geração 3: Dive. | HM08
Mostra conversas da história conforme ela avança. | Holo Caster
Mel de aroma doce. Pode ser vendido barato nas lojas. | Honey
Sem efeito. Mostra que você virou Champion. | Honor of Kalos
Cenoura que cresceu em um campo coberto de neve. A montaria do King of Bountiful Harvests gosta dela. | Iceroot Carrot
Cenoura que cresceu em um campo sombrio. A montaria do King of Bountiful Harvests gosta dela. | Shaderoot Carrot
Troque por uma Sun Stone em X e Y, ou por Pidgeotite em Omega Ruby e Alpha Sapphire. | Intriguing Stone
A Velocidade de quem segura cai pela metade, e ele fica no chão. | Iron Ball
Obriga um Pokémon aliado a largar o item que segura. | Item Drop
Ativa à força o item que um Pokémon aliado segura. | Item Urge
Chama o Rayquaza à Embedded Tower. | Jade Orb
A versão final da Feather Ball. Voa rápido e reto, boa para Pokémon ágeis ou que voam alto. | Jet Ball
Versão melhorada da Feather Ball. Voa rápido e reto, boa para Pokémon ágeis ou que voam alto. | Wing Ball
Versão melhorada da Heavy Ball. Voa baixo e perto, mas funciona muito bem em um Pokémon que não percebeu você. | Leaden Ball
Registra o que o jogador fez de importante. | Journal
Permite que os Pokémon do jogador façam a Mega Evolução. | Key Stone, Mega Bracelet, Mega Ring
Carteira esquecida por Kofu, líder do ginásio de Cascarrafa. Entregue a ele em Porto Marinada. | Kofu’s Wallet
A Poké Ball do Koraidon, dada por Arven. | Koraidon’s Poké Ball
A Poké Ball do Miraidon, dada por Arven. | Miraidon’s Poké Ball
A precisão dos golpes contra quem segura fica 0,95×. | Lax Incense
Pedaço de lâmina antiga. Só o Bisharp que lidera um grupo de Pawniard segura. | Leader’s Crest
Carta escrita em uma folha, com pegadas de Pikachu. | Leaf Letter
Toalha de mesa com Pokémon do tipo Grass, para piqueniques. | Leafy Tablecloth
Em Legends: Arceus, o Judgment do Arceus muda para um tipo supereficaz. | Legend Plate
Pista sobre o King of Bountiful Harvests, escrita por Peony, com uma foto antiga. | Legendary Clue 1
Pista sobre a lenda dos gigantes, escrita por Peony. | Legendary Clue 2
Pista sobre a lenda dos Pokémon pássaros, escrita por Peony. | Legendary Clue 3
Pista que Peony deixou cair, com a foto de um buraco brilhante sobre o Max Lair. | Legendary Clue?
Permite mudar a cor dos olhos do jogador. | Lens Case
Carta do presidente da Devon Corp para Steven. | Letter
Dá acesso ao Liberty Garden e ao Victini. | Liberty Pass
Faz funcionar o elevador do esconderijo da Team Rocket em Celadon. | Lift Key
Chama o Reshiram para a batalha final contra N. | Light Stone
Brinco que alguém deixou cair. Só colecionável. | Lone Earring
Avança a história do Looker depois do fim do jogo. | Looker Ticket
Poké Doll perdida pela Copycat de Saffron City. Troque por um Pass. | Lost Item
Segurando: dobra o dinheiro ganho na batalha. Não acumula com Amulet Coin. Na criação, Chansey e Blissey geram um ovo de Happiny. | Luck Incense
Segurando: aumenta em 50% a Exp. ganha na batalha. | Lucky Egg
Com Chansey, a chance de golpe crítico fica sempre no nível 2 (25%). | Lucky Punch
Cura os pesadelos do filho do marinheiro em Canalave City. | Lunar Wing
Atrai Pokémon raros por pouco tempo. | Lure
Atrai Pokémon raros por mais tempo que o Lure. | Super Lure
Atrai Pokémon raros por mais tempo que o Super Lure. | Max Lure
Mais rápida que a Acro Bike. Sobe ladeiras de areia e passa por chão rachado. | Mach Bike
Precisa voltar para a Power Plant para o Magnet Train funcionar. | Machine Part
Palito de sanduíche em forma de varinha mágica. | Magical Heart Pick, Magical Star Pick
Dá acesso ao esconderijo da Team Magma no Jagged Pass. | Magma Emblem
Pedra com magma dentro. | Magma Stone
Permite montar no Groudon na Cave of Origin. | Magma Suit
Permite mudar a cor do batom do jogador. | Makeup Bag
Bolinha de gude. Só colecionável. | Marble
Bola macia com tema de Marill, para jogar no piquenique. | Marill Ball
Aumenta a chance de encontrar um Pokémon com marca. | Mark Charm
Mel feito por Vespiquen com Dynamax. Tem o mesmo efeito de um Max Revive e pode entrar na Max Soup. | Max Honey
Cogumelos que mudam formas de Dynamax. Na batalha, sobem todos os stats do Pokémon. | Max Mushrooms
Guarda as medalhas do Medal Rally. | Medal Box
Dá acesso à Newmoon Island e ao Darkrai. | Member Card
Cura a paixão de quem segura. Uso único. | Mental Herb
Com Ditto, a Defesa e a Def. Esp. ficam 1,5×, mesmo depois do Transform. | Metal Powder
FireRed e LeafGreen: entregue ao pai da Lostelle. Ruby, Sapphire e Emerald: troque com o Professor Cozmo por TM27 (Return). | Meteorite
Leva o Meteorite à forma final e permite a Mega Evolução do Rayquaza. | Meteorite Shard
O dano de um golpe usado em turnos seguidos aumenta, até 2× depois de 10 turnos. | Metronome
Toalha de mesa criada pelo Pewter Museum of Science, para piqueniques. | Monstrous Tablecloth
Faz Nebby evoluir para Lunala quando usada no Altar of the Moone. | Moon Flute
Faz Nebby evoluir para Solgaleo quando usada no Altar of the Sunne. | Sun Flute
Entregue ao Professor Elm. | Mystery Egg
Dá acesso ao Navel Rock e a Lugia ou Ho-Oh. | MysticTicket
Venda por 5.000 Pokédollars, ou ao Ore Collector por 10.000. | Nugget
Dá acesso ao Seabreak Path, ao Flower Paradise e ao Shaymin. | Oak’s Letter
Entregue ao Prof. Oak em troca de uma Pokédex. | Oak’s Parcel
Use na torre da Route 209 para encontrar Spiritomb, depois de pelo menos 32 cumprimentos no Underground. | Odd Keystone
Entregue à avó da Cynthia em Celestic Town em troca de HM04 (Surf). | Old Charm
Carta de uma menina para entregar a um menino. | Old Letter
Dá acesso à Faraway Island e ao Mew. Só foi distribuído no Japão. | Old Sea Map
Poké Ball única, para capturar o Pokémon enfurecido no Temple of Sinnoh. | Origin Ball
Dobra a chance de dois Pokémon gerarem um ovo no Day Care, a cada 255 passos. | Oval Charm
Permite que o jogador e a mãe vejam o show de estrelas no Mossdeep Space Center. | Pair of Tickets
Registra Friend Codes e mostra o seu. | Pal Pad
Palito de sanduíche com um guarda-sol. | Parasol Pick
Entregue ao rival em Jubilife City. Contém Town Maps. | Parcel
Palito de sanduíche com uma vela de faíscas, para festas. | Party Sparkler Pick
Permite andar no Magnet Train entre Goldenrod City e Saffron City. | Pass
Ativa Pass Powers. | Pass Orb
Venda por 700 Pokédollars, ou ao Ore Collector por 1.400. | Pearl
Venda ao Ore Collector por 25.000 Pokédollars. | Pearl String
Dá acesso à Nature Preserve. | Permit
Petisco de Pewter City. Cura qualquer status do Pokémon. | Pewter Crunchies
Cesta com tudo para fazer um piquenique com os Pokémon. | Picnic Set
Palito de sanduíche com a cara do Pikachu. | Pika-Pika Pick
Palito de sanduíche com o Pikachu piscando. | Winking Pika Pick
Palito de sanduíche com a cara do Eevee. | Vee-Vee Pick
Palito de sanduíche com o Eevee sorrindo. | Smiling Vee Pick
Serve para fazer uma Love Ball. | Pink Apricorn
Toalha de mesa xadrez azul, para piqueniques. | Plaid Tablecloth (B)
Toalha de mesa xadrez vermelha, para piqueniques. | Plaid Tablecloth (R)
Toalha de mesa xadrez amarela, para piqueniques. | Plaid Tablecloth (Y)
Necessário para avançar na Plasma Frigate. | Plasma Card
Guarda Poffins. | Poffin Case
Conta os Battle Points ganhos. | Point Card
Acorda Pokémon que dormem, como o Snorlax que bloqueia estradas. | Poké Flute
Serve para achar Pokémon raros ou brilhantes. Recarrega em 50 passos. | Poké Radar
Guarda Pokéblocks. | Pokéblock Case
Cria e guarda Pokéblocks. | Pokéblock Kit
Dá acesso às caixas de Pokémon. Não funciona em alguns lugares. | Pokémon Box Link
Bola de lama polida até brilhar. Só colecionável. | Polished Mud Ball
Guarda o Berry Powder feito no Berry Crusher. | Powder Jar
Permite entrar na Kalos Power Plant. | Power Plant Pass
Aumenta em 60% o PP máximo de um golpe. | PP Max
Aumenta em 20% o PP máximo de um golpe. | PP Up
Pena bonita, mas sem efeito. | Pretty Feather
Muda o Hoopa para a forma Unbound por até 3 dias. | Prison Bottle
Entregue à mãe do jogador em troca do Town Map e de uma Potion. | Prof’s Letter
Máscara perdida pelo Professor Kukui. | Professor’s Mask
Guarda acessórios para o Pokémon Musical. | Prop Case
Impede encontros selvagens de nível menor que o do primeiro Pokémon da equipe. Na criação, Chimecho gera um ovo de Chingling. | Pure Incense
A cada turno, quem segura tem cerca de 23,4% de chance de agir primeiro entre os golpes de mesma prioridade. | Quick Claw
Pétala que brilha de leve, dada pelo King of Bountiful Harvests. | Radiant Petal
HeartGold e SoulSilver: troque por TM64. Gerações 2 e 5: funciona como uma Potion. | Rage Candy Bar
Dá acesso a todas as Sevii Islands. | Rainbow Pass
Chama o Ho-Oh ao topo da Bell Tower. | Rainbow Wing
Serve para fazer uma Level Ball. | Red Apricorn
Cura a paixão. | Red Flute
Entregue ao Mr. Pokémon em troca de um Exp. Share. | Red Scale
Rédeas que brilham contra a luz, dadas ao King of Bountiful Harvests em agradecimento. | Reins of Unity
Venda ao Villa Owner por 100.000 Pokédollars. | Relic Band
Venda ao Villa Owner por 1.000 Pokédollars. | Relic Copper
Venda ao Villa Owner por 300.000 Pokédollars. | Relic Crown
Venda ao Villa Owner por 10.000 Pokédollars. | Relic Gold
Venda ao Villa Owner por 5.000 Pokédollars. | Relic Silver
Venda ao Villa Owner por 200.000 Pokédollars. | Relic Statue
Venda ao Villa Owner por 50.000 Pokédollars. | Relic Vase
Desfaz as mudanças de stats de um Pokémon aliado. | Reset Urge
Alterna Tornadus, Thundurus e Landorus entre as formas Incarnate e Therian. | Reveal Glass
Dá 2 Berries a mais. | Rich Mulch
Pão para sanduíches, de sabor salgado. | Baguette
Ingrediente para sanduíches, de sabor salgado e amargo. | Fried Fillet
Permite andar rápido e em qualquer direção. | Roller Skates
Bastão para o Rotom Phone, que permite tirar selfies de mais longe. | Roto-Stick
Bicicleta que usa o Rotom para dar um impulso extra. | Rotom Bike
Catálogo de aparelhos em que o Rotom pode entrar. Serve para mudar a forma dele. | Rotom Catalog
Smartphone com um Rotom dentro, usado para vários aplicativos. | Rotom Phone
Entregue ao Celio junto com a Sapphire para ativar a Network Machine e ganhar o Rainbow Pass. | Ruby
Entregue ao Celio junto com a Ruby para ativar a Network Machine e ganhar o Rainbow Pass. | Sapphire
Passagem de navio. Ruby, Sapphire e Emerald: S.S. Tidal. FireRed e LeafGreen: S.S. Anne. HeartGold e SoulSilver: S.S. Aqua. | S.S. Ticket
Condimento lendário de sabor salgado, para sanduíches. | Salty Herba Mystica
Sanduíche de legumes, carne ou outros ingredientes, bom para o piquenique. | Sandwich
Entregue ao Captain Stern em troca de um DeepSeaTooth ou um DeepSeaScale. | Scanner
Registro da expedição de Heath à Great Crater of Paldea. Traz o nome “Sada”. | Scarlet Book
Registro da expedição de Heath à Great Crater of Paldea. Traz o nome “Turo”. | Violet Book
Pergaminho com os segredos do caminho das trevas. Faz certa espécie de Pokémon evoluir. | Scroll of Darkness
Pergaminho com os segredos do caminho da água. Faz certa espécie de Pokémon evoluir. | Scroll of Waters
Guarda Seals, que enfeitam as cápsulas de Poké Ball. | Seal Case
Geração 4: chave da sala dos aparelhos do Rotom. Geração 3: chave do ginásio de Cinnabar. | Secret Key
Cura a Ampharos no topo do Olivine Lighthouse. | Secret Potion
Faz os stats crescerem por igual, sem nenhum a mais nem a menos. | Serious Mint
Aumenta a chance de achar um Pokémon brilhante. | Shiny Charm
Sem efeito. Geração 3: troque 4 destes e 4 Shoal Shells por um Shell Bell. | Shoal Salt
Sem efeito. Geração 3: troque 4 destas e 4 Shoal Salts por um Shell Bell. | Shoal Shell
Mostra a forma verdadeira dos fantasmas na Pokémon Tower. | Silph Scope
Folha prateada misteriosa. Ninguém achou ainda a árvore dela. | Silver Leaf
Chama o Lugia às Whirl Islands. | Silver Wing
Buquê pequeno feito com carinho para um treinador. | Small Bouquet
Livro da Professora Sonia sobre as lendas de Galar. | Sonia’s Book
Guarda a cinza vulcânica da Route 113. | Soot Sack
Com Latias ou Latios, o At. Esp. e a Def. Esp. ficam 1,5×. | Soul Dew
Condimento lendário de sabor azedo, para sanduíches. | Sour Herba Mystica
Necessária para ganhar um Z-Ring. | Sparkling Stone
Condimento lendário de sabor picante, para sanduíches. | Spicy Herba Mystica
Toalha de mesa com rostos de Pokémon do tipo Ghost, para piqueniques. | Spooky Tablecloth
Serve para regar Berries. | Sprayduck, Sprinklotad, Wailmer Pail
Use no Sudowoodo que bloqueia a Route 36. Também rega Berries. | Squirt Bottle
As Berries ficam mais tempo na planta. | Stable Mulch
Platinum: troque por um Shard de cada cor. Black e White: troque por PP Up. Venda por 4.900 Pokédollars, ou ao Ore Collector por 9.800. | Star Piece
Venda por 1.000 Pokédollars, ou ao Ore Collector por 2.000. | Stardust
Garrafa térmica de aço inox, para piqueniques. | Steel Bottle (B), Steel Bottle (R), Steel Bottle (Y)
Com Farfetch’d, a chance de golpe crítico fica sempre no nível 2 (25%). | Stick
Dá acesso ao depósito da Team Galactic em Veilstone City. | Storage Key
Aparece no lugar da Poké Ball que não existe no jogo atual. | Strange Ball
Só serve para vender. | Strange Souvenir
Mola pequena e esticada. Só colecionável. | Stretchy Spring
Aumenta as opções nas boutiques e nos salões de cabelo. | Style Card, Teal Style Card
Abre um prédio trancado no Lakeside Resort. | Suite Key
Aumenta a chance de mutação das Berries. | Surprise Mulch
Condimento lendário de sabor doce, para sanduíches. | Sweet Herba Mystica
Dá acesso a Saffron City. | Tea
Ensina o básico para treinadores. | Teachy TV
Máscara que a Ogerpon deixou cair ao fugir do Festival of Masks. | Teal Mask
Quando carregada, permite que um Pokémon use Terastal. | Tera Orb
Permite que as Kimono Girls chamem o Lugia. | Tidal Bell
Broto de bambu pequeno e raro, valorizado por quem gosta de boa comida. | Tiny Bamboo Shoot
FireRed e LeafGreen: troque 2 para reaprender golpes de nível. Venda por 250 Pokédollars, ou ao Hungry Maid por 500. | Tiny Mushroom
Guarda TMs. | TM Case
Ensina um soco de muita força. | TM00
Ensina um golpe a um Pokémon. | TM96, TM97, TM98, TM99, TM100
Sem descrição na fonte. | TM101, TM172, TM102, TM103, TM104, TM105, TM106, TM107, TM108, TM109, TM110, TM111, TM112, TM113, TM114, TM115, TM116, TM117, TM118, TM119, TM120, TM121, TM122, TM123, TM124, TM125, TM126, TM127, TM128, TM129, TM130, TM131, TM132, TM133, TM134, TM135, TM136, TM137, TM138, TM139, TM140, TM141, TM142, TM143, TM144, TM145, TM146, TM147, TM148, TM149, TM150, TM151, TM152, TM153, TM154, TM155, TM156, TM157, TM158, TM159, TM160, TM161, TM162, TM163, TM164, TM165, TM166, TM167, TM168, TM169, TM170, TM171, TM173, TM174, TM175, TM176, TM177, TM178, TM179, TM180, TM181, TM182, TM183, TM184, TM185, TM186, TM187, TM188, TM189, TM190, TM191, TM192, TM193, TM194, TM195, TM196, TM197, TM198, TM199, TM200, TM201, TM202, TM203, TM204, TM205, TM206, TM207, TM208, TM209, TM210, TM211, TM212, TM213, TM214, TM215, TM216, TM217, TM218, TM219, TM220, TM221, TM222, TM223, TM224, TM225, TM226, TM227, TM228, TM229
Dá acesso a Kiloude City. | TMV Pass
Mostra o mapa da região. | Town Map
Dá acesso às três primeiras Sevii Islands. | Tri-Pass
Concha branca vinda de um mar quente. Só colecionável. | Tropical Shell
Registra os tipos de Unown capturados. | Unown Report
Grava batalhas sem fio, por Wi-Fi ou da Battle Frontier, e guarda pontos. | Vs. Recorder
Permite batalhar de novo contra os treinadores na tela. Recarrega em 100 passos. | Vs. Seeker
Toalha de mesa com Pokémon em estilo de livro infantil, para piqueniques. | Whimsical Tablecloth
Serve para fazer uma Fast Ball. | White Apricorn
Dobra a chance de encontrar Pokémon selvagens. | White Flute
Pelo da crina de Glastrier, a montaria do King of Bountiful Harvests. | White Mane Hair
Jogue em um Pokémon Den para atrair um Pokémon selvagem com Dynamax. | Wishing Piece
Pedra com um poder misterioso, encontrada na região de Galar. | Wishing Star
Objeto de madeira lascado, que parece ser parte de alguma coisa. | Wooden Crown
Dá acesso ao Valley Windworks. | Works Key
Faz chamadas de vídeo para até quatro pessoas. | Xtransceiver
Novelo de lã. Só colecionável. | Yarn Ball
Serve para fazer uma Moon Ball. | Yellow Apricorn
Cura a confusão. | Yellow Flute
Permite que os Pokémon do jogador usem Z-Moves. | Z-Ring
Guarda as células e os núcleos de Zygarde. Pode ensinar golpes ao Zygarde. | Zygarde Cube
`;

const POR_ITEM = new Map(LINHAS.trim().split('\n').flatMap(l => {
  const [texto, itens] = l.split(' | ');
  return itens.split(', ').map(n => [n, texto]);
}));
/** Nomes traduzidos aqui, para o teste achar nome que não existe mais. */
export const NOMES = [...POR_ITEM.keys()];

const SABOR = { sweet: 'doce', salty: 'salgado', sour: 'azedo', tart: 'azedo', bitter: 'amargo', bitterness: 'amargo', spicy: 'picante', spiciness: 'picante', sweetness: 'doce', saltiness: 'salgado', smoky: 'defumado' };
const DE_SANDUICHE = /\b(ingredient|condiment|seasoning|veggie)\b/;
/** Ingrediente de sanduíche: o que distingue um do outro é o sabor, que a descrição original cita. */
function sanduiche(en) {
  if (!DE_SANDUICHE.test(en)) return null;
  const sabores = [...new Set((en.toLowerCase().match(/[a-z]+/g) || []).map(p => SABOR[p]).filter(Boolean))];
  const lista = sabores.length > 1 ? `${sabores.slice(0, -1).join(', ')} e ${sabores.at(-1)}` : sabores[0];
  return `${/condiment|seasoning/.test(en.split('. ')[0]) ? 'Condimento' : 'Ingrediente'} para sanduíches${lista ? `, de sabor ${lista}` : ''}.`;
}

export const itemEmPortugues = (nome, en) => POR_ITEM.get(nome) || (/cooking at your camp/.test(en) ? 'Ingrediente para fazer curry no acampamento.' : sanduiche(en));
