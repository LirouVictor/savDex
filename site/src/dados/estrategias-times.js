// Os times de exemplo das Estratégias, montados por nós para mostrar a ideia: não são times de torneio, e a página diz isso.
// Cada linha: Pokémon @ item | habilidade | golpes | papel. Sem habilidade na geração 2. As gerações em que o time vale não se
// escrevem aqui: saem das tabelas (geracoesDoTime, em estrategias.js), e test/estrategias.test.js falha se uma geração ficar sem time.
// O papel é traduzido em estrategias-textos.js.

const D = 'duplas', S = 'individual';
export default {
  sol: [
    [D, `Torkoal @ Heat Rock | Drought | Eruption, Heat Wave, Solar Beam, Protect | Põe o sol ao entrar e bate com força total nos primeiros turnos.
Venusaur @ Life Orb | Chlorophyll | Sleep Powder, Sludge Bomb, Giga Drain, Protect | Com a Speed em dobro, age antes de quase todos.
Charizard @ Choice Specs | Solar Power | Heat Wave, Air Slash, Overheat, Solar Beam | Bate com os golpes que o sol reforça.
Incineroar @ Sitrus Berry | Intimidate | Fake Out, Flare Blitz, U-turn, Protect | Dá tempo aos parceiros com Fake Out e Intimidate.
Garchomp @ Choice Scarf | Rough Skin | Earthquake, Rock Slide, Dragon Claw, Stomping Tantrum | Derruba os tipos que resistem a Fire.
Gastrodon @ Leftovers | Storm Drain | Earth Power, Ice Beam, Recover, Protect | Absorve os golpes Water que ameaçam o time.`],
    [S, `Ninetales @ Heat Rock | Drought | Flamethrower, Will-O-Wisp, Solar Beam, Substitute | Põe o sol ao entrar e enfraquece quem ataca com queimadura.
Venusaur @ Life Orb | Chlorophyll | Growth, Giga Drain, Sludge Bomb, Sleep Powder | Com a Speed em dobro, sobe os stats e varre.
Heatran @ Choice Scarf | Flash Fire | Fire Blast, Solar Beam, Earth Power, Dragon Pulse | Bate com os golpes que o sol reforça.
Donphan @ Leftovers | Sturdy | Rapid Spin, Stealth Rock, Earthquake, Ice Shard | Tira o Stealth Rock, que machuca quem é Fire.
Dugtrio @ Focus Sash | Arena Trap | Earthquake, Stone Edge, Sucker Punch, Sunny Day | Prende e derruba quem põe outro clima.
Dragonite @ Lum Berry | Multiscale | Dragon Dance, Outrage, Extreme Speed, Fire Punch | Fecha a partida depois que as defesas caem.`],
    [S, `Groudon @ Leftovers | Drought | Earthquake, Rock Slide, Swords Dance, Fire Blast | Põe o sol ao entrar, e ele não acaba sozinho.
Exeggutor @ Lum Berry | Chlorophyll | Sleep Powder, Solar Beam, Psychic, Explosion | Com a Speed em dobro, age antes de quase todos.
Charizard @ Petaya Berry | Blaze | Fire Blast, Dragon Claw, Substitute, Earthquake | Bate com os golpes que o sol reforça.
Houndoom @ Leftovers | Flash Fire | Flamethrower, Solar Beam, Crunch, Will-O-Wisp | Bate com os golpes que o sol reforça.
Skarmory @ Leftovers | Keen Eye | Spikes, Whirlwind, Drill Peck, Rest | Põe Spikes e aguenta golpes físicos.
Blissey @ Leftovers | Natural Cure | Soft-Boiled, Ice Beam, Toxic, Aromatherapy | Aguenta golpes especiais e cura o time.`],
    [S, `Exeggutor @ Leftovers || Sunny Day, Solar Beam, Psychic, Sleep Powder | Põe o sol com Sunny Day e já ataca com Solar Beam.
Charizard @ Charcoal || Sunny Day, Fire Blast, Earthquake, Rock Slide | Bate com os golpes que o sol reforça.
Houndoom @ Leftovers || Sunny Day, Solar Beam, Fire Blast, Crunch | Bate com os golpes que o sol reforça.
Jumpluff @ Leftovers || Sleep Powder, Leech Seed, Synthesis, Encore | Atrapalha o adversário e se cura mais com o sol.
Snorlax @ Leftovers || Body Slam, Earthquake, Curse, Rest | Aguenta golpes especiais e fecha a partida.
Skarmory @ Leftovers || Drill Peck, Whirlwind, Rest, Sleep Talk | Aguenta os golpes físicos por todos.`],
  ],
  chuva: [
    [D, `Pelipper @ Damp Rock | Drizzle | Hurricane, Weather Ball, Protect, Tailwind | Põe a chuva ao entrar e acerta sempre com Hurricane.
Ludicolo @ Life Orb | Swift Swim | Fake Out, Hydro Pump, Giga Drain, Ice Beam | Com a Speed em dobro, age antes de quase todos.
Kingdra @ Choice Specs | Swift Swim | Muddy Water, Draco Meteor, Hydro Pump, Ice Beam | Com a Speed em dobro, age antes de quase todos.
Raichu @ Focus Sash | Lightning Rod | Thunder, Fake Out, Protect, Nuzzle | Absorve os golpes Electric que ameaçam o time.
Ferrothorn @ Leftovers | Iron Barbs | Power Whip, Gyro Ball, Leech Seed, Protect | A chuva cobre a fraqueza dele a Fire.
Scizor @ Occa Berry | Technician | Bullet Punch, U-turn, Swords Dance, Protect | A chuva cobre a fraqueza dele a Fire.`],
    [D, `Pelipper @ Damp Rock | Drizzle | Hurricane, Weather Ball, Protect, Tailwind | Põe a chuva ao entrar e acerta sempre com Hurricane.
Basculegion @ Life Orb | Swift Swim | Wave Crash, Last Respects, Aqua Jet, Protect | Com a Speed em dobro, age antes de quase todos.
Kingdra @ Choice Specs | Swift Swim | Muddy Water, Draco Meteor, Hydro Pump, Ice Beam | Com a Speed em dobro, age antes de quase todos.
Archaludon @ Assault Vest | Stamina | Electro Shot, Flash Cannon, Draco Meteor, Body Press | Com a chuva, Electro Shot sai no mesmo turno.
Amoonguss @ Rocky Helmet | Regenerator | Spore, Rage Powder, Pollen Puff, Protect | Atrai os golpes para proteger quem ataca.
Incineroar @ Safety Goggles | Intimidate | Fake Out, Knock Off, Parting Shot, Flare Blitz | Dá tempo aos parceiros com Fake Out e Intimidate.`],
    [S, `Politoed @ Damp Rock | Drizzle | Scald, Toxic, Encore, Protect | Põe a chuva ao entrar e atrapalha quem quer trocar o clima.
Ludicolo @ Life Orb | Swift Swim | Hydro Pump, Giga Drain, Ice Beam, Rain Dance | Com a Speed em dobro, varre.
Tornadus @ Life Orb | Prankster | Hurricane, U-turn, Superpower, Taunt | Com a chuva, Hurricane não erra.
Ferrothorn @ Leftovers | Iron Barbs | Spikes, Leech Seed, Power Whip, Protect | A chuva cobre a fraqueza dele a Fire.
Jirachi @ Leftovers | Serene Grace | Stealth Rock, Thunder, Wish, Iron Head | Com a chuva, Thunder não erra.
Starmie @ Leftovers | Natural Cure | Scald, Rapid Spin, Thunder, Recover | Tira as armadilhas do lado do time.`],
    [S, `Kyogre @ Leftovers | Drizzle | Surf, Thunder, Ice Beam, Calm Mind | Põe a chuva ao entrar, e ela não acaba sozinha.
Kingdra @ Leftovers | Swift Swim | Surf, Hydro Pump, Ice Beam, Rain Dance | Com a Speed em dobro, varre.
Ludicolo @ Leftovers | Swift Swim | Surf, Giga Drain, Ice Beam, Leech Seed | Com a Speed em dobro, age antes de quase todos.
Zapdos @ Leftovers | Pressure | Thunder, Drill Peck, Thunder Wave, Rest | Com a chuva, Thunder não erra.
Metagross @ Leftovers | Clear Body | Meteor Mash, Earthquake, Explosion, Rock Slide | A chuva cobre a fraqueza dele a Fire.
Snorlax @ Leftovers | Thick Fat | Body Slam, Curse, Rest, Earthquake | Aguenta golpes especiais e fecha a partida.`],
    [S, `Zapdos @ Leftovers || Rain Dance, Thunder, Drill Peck, Rest | Põe a chuva com Rain Dance e já ataca com Thunder.
Vaporeon @ Leftovers || Rain Dance, Hydro Pump, Ice Beam, Rest | Bate com os golpes que a chuva reforça.
Starmie @ Mystic Water || Hydro Pump, Thunder, Rapid Spin, Recover | Bate com os golpes que a chuva reforça.
Kingdra @ Leftovers || Rain Dance, Hydro Pump, Ice Beam, Rest | Bate com os golpes que a chuva reforça.
Forretress @ Leftovers || Spikes, Rapid Spin, Explosion, Toxic | A chuva cobre a fraqueza dele a Fire.
Snorlax @ Leftovers || Body Slam, Earthquake, Curse, Rest | Aguenta golpes especiais e fecha a partida.`],
  ],
  areia: [
    [S, `Tyranitar @ Smooth Rock | Sand Stream | Stealth Rock, Crunch, Stone Edge, Earthquake | Põe a areia ao entrar e fica com mais Sp. Def.
Excadrill @ Life Orb | Sand Rush | Swords Dance, Earthquake, Iron Head, Rapid Spin | Com a Speed em dobro, varre.
Garchomp @ Rocky Helmet | Rough Skin | Earthquake, Dragon Claw, Swords Dance, Fire Blast | A areia não o machuca, e ele cobre Fire e Electric.
Gliscor @ Toxic Orb | Poison Heal | Earthquake, Roost, Protect, Toxic | Aguenta enquanto a areia desgasta o outro lado.
Rotom Wash @ Leftovers | Levitate | Volt Switch, Hydro Pump, Will-O-Wisp, Protect | Segura Water e Ground, que ameaçam o time.
Ferrothorn @ Leftovers | Iron Barbs | Spikes, Leech Seed, Power Whip, Gyro Ball | Resiste a Water e Grass, que ameaçam o time.`],
    [D, `Tyranitar @ Smooth Rock | Sand Stream | Rock Slide, Crunch, Protect, Low Kick | Põe a areia ao entrar e fica com mais Sp. Def.
Excadrill @ Focus Sash | Sand Rush | Earthquake, Iron Head, Rock Slide, Protect | Com a Speed em dobro, age antes de quase todos.
Garchomp @ Life Orb | Rough Skin | Earthquake, Dragon Claw, Swords Dance, Protect | A areia não o machuca, e ele cobre Fire e Electric.
Rotom Wash @ Sitrus Berry | Levitate | Hydro Pump, Thunderbolt, Will-O-Wisp, Protect | Não leva dano do Earthquake dos parceiros.
Amoonguss @ Rocky Helmet | Regenerator | Spore, Rage Powder, Giga Drain, Protect | Atrai os golpes para proteger quem ataca.
Corviknight @ Leftovers | Mirror Armor | Tailwind, Brave Bird, Roost, Iron Head | Não leva dano do Earthquake dos parceiros.`],
    [S, `Tyranitar @ Leftovers | Sand Stream | Rock Slide, Crunch, Earthquake, Dragon Dance | Põe a areia ao entrar, e ela não acaba sozinha.
Skarmory @ Leftovers | Keen Eye | Spikes, Whirlwind, Rest, Drill Peck | Põe Spikes e força trocas, que somam com a areia.
Swampert @ Leftovers | Torrent | Earthquake, Ice Beam, Surf, Protect | A areia não o machuca, e ele segura Fire e Electric.
Claydol @ Leftovers | Levitate | Rapid Spin, Earthquake, Psychic, Explosion | Tira as armadilhas do lado do time.
Metagross @ Choice Band | Clear Body | Meteor Mash, Earthquake, Explosion, Rock Slide | A areia não o machuca, e ele abre buracos na defesa.
Aerodactyl @ Choice Band | Rock Head | Rock Slide, Earthquake, Aerial Ace, Hidden Power | Fecha a partida, porque é o mais rápido do time.`],
    [S, `Tyranitar @ Leftovers || Sandstorm, Crunch, Rock Slide, Earthquake | Põe a areia com o golpe Sandstorm.
Skarmory @ Leftovers || Whirlwind, Drill Peck, Rest, Toxic | Força trocas enquanto a areia desgasta.
Steelix @ Leftovers || Earthquake, Roar, Curse, Rest | A areia não o machuca, e ele força trocas.
Forretress @ Leftovers || Spikes, Rapid Spin, Explosion, Toxic | Põe Spikes, que somam com a areia.
Golem @ Leftovers || Earthquake, Rock Slide, Explosion, Roar | A areia não o machuca, e ele abre buracos na defesa.
Rhydon @ Leftovers || Earthquake, Rock Slide, Curse, Rest | A areia não o machuca, e ele fecha a partida.`],
  ],
  neve: [
    [S, `Ninetales Alola @ Light Clay | Snow Warning | Aurora Veil, Blizzard, Freeze-Dry, Moonblast | Põe a neve ao entrar e usa Aurora Veil no turno seguinte.
Sandslash Alola @ Life Orb | Slush Rush | Swords Dance, Triple Axel, Iron Head, Earthquake | Com a Speed em dobro, varre.
Weavile @ Heavy-Duty Boots | Pressure | Swords Dance, Triple Axel, Knock Off, Ice Shard | Sobe o Attack protegido pelo Aurora Veil.
Dragonite @ Weakness Policy | Multiscale | Dragon Dance, Dragon Claw, Extreme Speed, Earthquake | Sobe os stats protegido pelo Aurora Veil.
Slowking @ Heavy-Duty Boots | Regenerator | Scald, Slack Off, Future Sight, Thunder Wave | Segura Fire e Fighting, que ameaçam o time.
Gholdengo @ Leftovers | Good as Gold | Make It Rain, Shadow Ball, Nasty Plot, Recover | Impede que tirem o Aurora Veil com Defog.`],
    [S, `Ninetales Alola @ Light Clay | Snow Warning | Aurora Veil, Blizzard, Freeze-Dry, Encore | Põe o granizo ao entrar e usa Aurora Veil no turno seguinte.
Sandslash Alola @ Life Orb | Slush Rush | Swords Dance, Icicle Crash, Iron Head, Earthquake | Com a Speed em dobro, varre.
Dragonite @ Weakness Policy | Multiscale | Dragon Dance, Dragon Claw, Extreme Speed, Earthquake | Sobe os stats protegido pelo Aurora Veil.
Slowbro @ Leftovers | Regenerator | Scald, Slack Off, Psyshock, Thunder Wave | Segura Fire e Fighting, que ameaçam o time.
Heatran @ Leftovers | Flash Fire | Magma Storm, Earth Power, Stealth Rock, Taunt | Absorve os golpes Fire que ameaçam o time.
Excadrill @ Focus Sash | Mold Breaker | Rapid Spin, Earthquake, Iron Head, Rock Slide | Tira o Stealth Rock, que machuca quem é Ice.`],
    [S, `Abomasnow @ Icy Rock | Snow Warning | Blizzard, Giga Drain, Leech Seed, Protect | Põe o granizo ao entrar e acerta sempre com Blizzard.
Walrein @ Leftovers | Ice Body | Substitute, Protect, Surf, Toxic | Recupera HP a cada turno enquanto o granizo desgasta.
Starmie @ Life Orb | Natural Cure | Blizzard, Surf, Thunderbolt, Rapid Spin | Com o granizo, Blizzard não erra.
Heatran @ Leftovers | Flash Fire | Lava Plume, Earth Power, Stealth Rock, Roar | Absorve os golpes Fire que ameaçam o time.
Gliscor @ Leftovers | Hyper Cutter | Earthquake, Roost, Taunt, Toxic | Segura Fighting, que ameaça o time.
Tentacruel @ Black Sludge | Clear Body | Toxic Spikes, Rapid Spin, Surf, Ice Beam | Põe Toxic Spikes, que somam com o granizo.`],
    [S, `Regice @ Leftovers | Clear Body | Hail, Ice Beam, Thunderbolt, Rest | Põe o granizo com o golpe Hail.
Walrein @ Leftovers | Thick Fat | Hail, Surf, Ice Beam, Rest | Põe o granizo com o golpe Hail.
Skarmory @ Leftovers | Keen Eye | Spikes, Whirlwind, Rest, Drill Peck | Põe Spikes e força trocas, que somam com o granizo.
Swampert @ Leftovers | Torrent | Earthquake, Surf, Ice Beam, Protect | Segura Fire e Rock, que ameaçam o time.
Dusclops @ Leftovers | Pressure | Will-O-Wisp, Seismic Toss, Rest, Ice Beam | Segura Fighting, que ameaça o time.
Starmie @ Leftovers | Natural Cure | Rapid Spin, Surf, Thunderbolt, Recover | Tira as armadilhas do lado do time.`],
  ],
  grama: [
    [D, `Rillaboom @ Choice Band | Grassy Surge | Grassy Glide, Wood Hammer, U-turn, High Horsepower | Põe o terreno ao entrar e ataca com prioridade.
Incineroar @ Sitrus Berry | Intimidate | Fake Out, Flare Blitz, U-turn, Protect | Aproveita o Earthquake enfraquecido pelo terreno.
Heatran @ Leftovers | Flash Fire | Heat Wave, Earth Power, Protect, Flash Cannon | Com o terreno, leva metade do dano de Earthquake.
Urshifu Rapid-Strike @ Mystic Water | Unseen Fist | Surging Strikes, Close Combat, Aqua Jet, U-turn | Derruba os Fire que param o Rillaboom.
Tornadus @ Focus Sash | Prankster | Tailwind, Hurricane, Taunt, Protect | Dá Speed ao time com Tailwind.
Zapdos @ Lum Berry | Static | Thunderbolt, Hurricane, Roost, Protect | Derruba os Flying que resistem a Grass.`],
    [D, `Tapu Bulu @ Choice Band | Grassy Surge | Wood Hammer, Horn Leech, Superpower, Stone Edge | Põe o terreno ao entrar e bate com Wood Hammer reforçado.
Heatran @ Leftovers | Flash Fire | Heat Wave, Earth Power, Protect, Flash Cannon | Com o terreno, leva metade do dano de Earthquake.
Hawlucha @ Grassy Seed | Unburden | Acrobatics, High Jump Kick, Swords Dance, Protect | Gasta a semente do terreno e dobra a Speed.
Zapdos @ Sitrus Berry | Pressure | Thunderbolt, Heat Wave, Roost, Protect | Derruba os Flying que resistem a Grass.
Incineroar @ Figy Berry | Intimidate | Fake Out, Flare Blitz, U-turn, Protect | Dá tempo aos parceiros com Fake Out e Intimidate.
Milotic @ Rocky Helmet | Competitive | Scald, Ice Beam, Recover, Protect | Segura Fire e Ice, que ameaçam o time.`],
    [S, `Roserade @ Leftovers | Natural Cure | Grassy Terrain, Giga Drain, Sludge Bomb, Synthesis | Põe o terreno com o golpe e bate com Grass reforçado.
Gogoat @ Leftovers | Grass Pelt | Bulk Up, Horn Leech, Milk Drink, Earthquake | Com o terreno, tem 1,5× de Defense.
Heatran @ Leftovers | Flash Fire | Lava Plume, Earth Power, Stealth Rock, Protect | Com o terreno, leva metade do dano de Earthquake.
Aegislash @ Leftovers | Stance Change | King's Shield, Shadow Ball, Flash Cannon, Shadow Sneak | Com o terreno, leva metade do dano de Earthquake.
Rotom Wash @ Leftovers | Levitate | Volt Switch, Hydro Pump, Will-O-Wisp, Protect | Segura Fire e Flying, que ameaçam o time.
Dragonite @ Lum Berry | Multiscale | Dragon Dance, Dragon Claw, Extreme Speed, Fire Punch | Fecha a partida depois que as defesas caem.`],
  ],
  eletrico: [
    [S, `Pincurchin @ Terrain Extender | Electric Surge | Rising Voltage, Spikes, Recover, Scald | Põe o terreno ao entrar e deixa Spikes.
Raichu Alola @ Life Orb | Surge Surfer | Rising Voltage, Psyshock, Nasty Plot, Surf | Com a Speed em dobro, varre.
Magnezone @ Choice Specs | Magnet Pull | Rising Voltage, Flash Cannon, Volt Switch, Body Press | Prende os Steel que resistem ao time.
Zapdos @ Heavy-Duty Boots | Static | Hurricane, Thunderbolt, Roost, U-turn | Não leva dano dos golpes Ground.
Garchomp @ Rocky Helmet | Rough Skin | Stealth Rock, Earthquake, Dragon Claw, Fire Blast | Segura Electric e derruba os Ground.
Rillaboom @ Choice Band | Overgrow | Wood Hammer, Knock Off, U-turn, High Horsepower | Derruba os Ground, que anulam Electric.`],
    [S, `Miraidon @ Choice Specs | Hadron Engine | Electro Drift, Volt Switch, Draco Meteor, Overheat | Põe o terreno ao entrar e ganha Sp. Atk com ele.
Iron Bundle @ Heavy-Duty Boots | Quark Drive | Hydro Pump, Freeze-Dry, Ice Beam, Flip Turn | O terreno liga Quark Drive e sobe a Speed.
Iron Valiant @ Life Orb | Quark Drive | Moonblast, Close Combat, Knock Off, Thunderbolt | O terreno liga Quark Drive e sobe o maior stat.
Iron Hands @ Assault Vest | Quark Drive | Drain Punch, Thunder Punch, Ice Punch, Fake Out | O terreno liga Quark Drive e sobe o maior stat.
Iron Treads @ Leftovers | Quark Drive | Stealth Rock, Rapid Spin, Earthquake, Knock Off | Segura Electric e derruba os Steel.
Corviknight @ Leftovers | Pressure | Brave Bird, Roost, U-turn, Defog | Não leva dano dos golpes Ground.`],
    [S, `Tapu Koko @ Life Orb | Electric Surge | Thunderbolt, Dazzling Gleam, U-turn, Taunt | Põe o terreno ao entrar e já bate com Electric reforçado.
Raichu Alola @ Life Orb | Surge Surfer | Thunderbolt, Psyshock, Nasty Plot, Focus Blast | Com a Speed em dobro, varre.
Magnezone @ Leftovers | Magnet Pull | Thunderbolt, Flash Cannon, Volt Switch, Substitute | Prende os Steel que resistem ao time.
Hawlucha @ Electric Seed | Unburden | Swords Dance, Acrobatics, High Jump Kick, Roost | Gasta a semente do terreno e dobra a Speed.
Landorus Therian @ Leftovers | Intimidate | Earthquake, Stealth Rock, U-turn, Stone Edge | Segura Electric e derruba os Steel.
Greninja @ Choice Specs | Protean | Hydro Pump, Ice Beam, Dark Pulse, U-turn | Derruba os Ground, que anulam Electric.`],
    [S, `Manectric @ Life Orb | Lightning Rod | Electric Terrain, Thunderbolt, Overheat, Volt Switch | Põe o terreno com o golpe e bate com Electric reforçado.
Raikou @ Leftovers | Pressure | Thunderbolt, Calm Mind, Substitute, Shadow Ball | Bate com os golpes que o terreno reforça.
Magnezone @ Leftovers | Magnet Pull | Thunderbolt, Flash Cannon, Volt Switch, Substitute | Prende os Steel que resistem ao time.
Rotom Wash @ Leftovers | Levitate | Volt Switch, Hydro Pump, Will-O-Wisp, Thunderbolt | Não leva dano dos golpes Ground.
Landorus Therian @ Leftovers | Intimidate | Earthquake, Stealth Rock, U-turn, Stone Edge | Segura Electric e derruba os Steel.
Greninja @ Choice Specs | Protean | Hydro Pump, Ice Beam, Dark Pulse, U-turn | Derruba os Ground, que anulam Electric.`],
  ],
  psiquico: [
    [D, `Indeedee F @ Safety Goggles | Psychic Surge | Follow Me, Helping Hand, Psychic, Protect | Põe o terreno ao entrar e atrai os golpes para si.
Armarouge @ Life Orb | Flash Fire | Expanding Force, Heat Wave, Aura Sphere, Protect | Acerta os dois adversários com Expanding Force.
Hatterene @ Sitrus Berry | Magic Bounce | Expanding Force, Dazzling Gleam, Trick Room, Protect | Acerta os dois adversários com Expanding Force.
Gallade @ Clear Amulet | Sharpness | Psycho Cut, Sacred Sword, Leaf Blade, Protect | Derruba os Dark, que não levam dano de Psychic.
Garchomp @ Choice Scarf | Rough Skin | Earthquake, Rock Slide, Dragon Claw, Stomping Tantrum | Derruba os Steel que resistem a Psychic.
Ursaluna @ Flame Orb | Guts | Facade, Headlong Rush, Earthquake, Protect | Lento, mas o terreno o protege dos golpes de prioridade.`],
    [D, `Indeedee F @ Safety Goggles | Psychic Surge | Follow Me, Helping Hand, Psychic, Protect | Põe o terreno ao entrar e atrai os golpes para si.
Hatterene @ Life Orb | Magic Bounce | Expanding Force, Dazzling Gleam, Trick Room, Protect | Acerta os dois adversários com Expanding Force.
Alakazam @ Focus Sash | Magic Guard | Expanding Force, Shadow Ball, Dazzling Gleam, Protect | Acerta os dois adversários com Expanding Force.
Conkeldurr @ Flame Orb | Guts | Drain Punch, Rock Slide, Ice Punch, Protect | Derruba os Dark, que não levam dano de Psychic.
Excadrill @ Leftovers | Mold Breaker | Earthquake, Iron Head, Rock Slide, Protect | Derruba os Steel que resistem a Psychic.
Togekiss @ Sitrus Berry | Serene Grace | Follow Me, Air Slash, Dazzling Gleam, Protect | Atrai os golpes para proteger quem ataca.`],
    [S, `Tapu Lele @ Choice Specs | Psychic Surge | Psychic, Moonblast, Psyshock, Focus Blast | Põe o terreno ao entrar e já bate com Psychic reforçado.
Hawlucha @ Psychic Seed | Unburden | Swords Dance, Acrobatics, High Jump Kick, Roost | Gasta a semente do terreno e dobra a Speed.
Magnezone @ Leftovers | Magnet Pull | Thunderbolt, Flash Cannon, Volt Switch, Substitute | Prende os Steel que resistem ao time.
Greninja @ Choice Specs | Protean | Hydro Pump, Ice Beam, Dark Pulse, U-turn | O terreno o protege dos golpes de prioridade.
Landorus Therian @ Leftovers | Intimidate | Earthquake, Stealth Rock, U-turn, Stone Edge | Derruba os Steel que resistem a Psychic.
Volcarona @ Leftovers | Flame Body | Quiver Dance, Fiery Dance, Bug Buzz, Giga Drain | O terreno o protege dos golpes de prioridade enquanto sobe os stats.`],
  ],
  nevoa: [
    [D, `Weezing Galar @ Terrain Extender | Misty Surge | Will-O-Wisp, Strange Steam, Taunt, Protect | Põe o terreno ao entrar e tira o ritmo do outro lado.
Garchomp @ Life Orb | Rough Skin | Earthquake, Rock Slide, Swords Dance, Protect | Leva menos dano de Dragon e não pega status.
Dragapult @ Lum Berry | Clear Body | Dragon Dance, Phantom Force, Dragon Darts, Protect | Leva menos dano de Dragon enquanto sobe os stats.
Gyarados @ Wacan Berry | Intimidate | Dragon Dance, Waterfall, Earthquake, Protect | Segura Steel e Ground, que ameaçam o time.
Volcarona @ Leftovers | Flame Body | Quiver Dance, Heat Wave, Giga Drain, Protect | Derruba os Steel, que param os Fairy.
Gardevoir @ Focus Sash | Telepathy | Misty Explosion, Psychic, Moonblast, Protect | Sai de campo com um Misty Explosion reforçado.`],
    [S, `Tapu Fini @ Leftovers | Misty Surge | Calm Mind, Scald, Moonblast, Taunt | Põe o terreno ao entrar e impede status no time todo.
Garchomp @ Leftovers | Rough Skin | Swords Dance, Earthquake, Dragon Claw, Stone Edge | Leva menos dano de Dragon e não pega status.
Volcarona @ Leftovers | Flame Body | Quiver Dance, Fiery Dance, Bug Buzz, Giga Drain | Derruba os Steel, que param os Fairy.
Ferrothorn @ Leftovers | Iron Barbs | Stealth Rock, Spikes, Leech Seed, Power Whip | Segura Water e Electric, que ameaçam o time.
Kartana @ Choice Scarf | Beast Boost | Leaf Blade, Sacred Sword, Knock Off, Smart Strike | Ataca sem medo de queimadura e paralisia.
Zapdos @ Leftovers | Pressure | Discharge, Heat Wave, Roost, Defog | Tira as armadilhas do lado do time.`],
    [S, `Sylveon @ Leftovers | Pixilate | Misty Terrain, Hyper Voice, Calm Mind, Wish | Põe o terreno com o golpe e cura os parceiros.
Garchomp @ Leftovers | Rough Skin | Swords Dance, Earthquake, Dragon Claw, Stone Edge | Leva menos dano de Dragon e não pega status.
Conkeldurr @ Leftovers | Sheer Force | Bulk Up, Drain Punch, Ice Punch, Poison Jab | Ataca sem medo de queimadura e paralisia.
Volcarona @ Leftovers | Flame Body | Quiver Dance, Fiery Dance, Bug Buzz, Giga Drain | Derruba os Steel, que param os Fairy.
Rotom Wash @ Leftovers | Levitate | Volt Switch, Hydro Pump, Thunderbolt, Protect | Segura Steel e Ground, que ameaçam o time.
Ferrothorn @ Leftovers | Iron Barbs | Stealth Rock, Spikes, Leech Seed, Power Whip | Segura Water e Electric, que ameaçam o time.`],
  ],
  'trick-room': [
    [D, `Porygon2 @ Eviolite | Download | Trick Room, Recover, Ice Beam, Thunderbolt | Põe Trick Room e aguenta para pôr de novo.
Hatterene @ Life Orb | Magic Bounce | Trick Room, Dazzling Gleam, Psychic, Protect | Põe Trick Room, e Magic Bounce devolve o Taunt.
Torkoal @ Charcoal | Drought | Eruption, Heat Wave, Solar Beam, Protect | Lento e forte: com Trick Room, bate antes de todos.
Rhyperior @ Weakness Policy | Lightning Rod | Rock Slide, High Horsepower, Protect, Earthquake | Lento e forte: com Trick Room, bate antes de todos.
Amoonguss @ Rocky Helmet | Regenerator | Spore, Rage Powder, Clear Smog, Protect | Atrai os golpes enquanto Trick Room é posto.
Conkeldurr @ Flame Orb | Guts | Drain Punch, Mach Punch, Ice Punch, Protect | Segue útil depois que Trick Room acaba, com Mach Punch.`],
    [D, `Bronzong @ Sitrus Berry | Levitate | Trick Room, Gyro Ball, Explosion, Protect | Põe Trick Room e bate com Gyro Ball, melhor em quem é lento.
Dusclops @ Leftovers | Pressure | Trick Room, Will-O-Wisp, Shadow Sneak, Protect | Põe Trick Room e aguenta para pôr de novo.
Rhyperior @ Life Orb | Solid Rock | Rock Slide, Earthquake, Megahorn, Protect | Lento e forte: com Trick Room, bate antes de todos.
Camerupt @ Charcoal | Solid Rock | Eruption, Heat Wave, Earth Power, Protect | Lento e forte: com Trick Room, bate antes de todos.
Hariyama @ Flame Orb | Guts | Fake Out, Close Combat, Ice Punch, Protect | Dá um turno livre a quem põe Trick Room, com Fake Out.
Marowak @ Thick Club | Lightning Rod | Earthquake, Fire Punch, Double-Edge, Protect | Lento e forte: com Trick Room, bate antes de todos.`],
  ],
  tailwind: [
    [D, `Whimsicott @ Focus Sash | Prankster | Tailwind, Encore, Moonblast, Protect | Põe Tailwind com prioridade.
Talonflame @ Sharp Beak | Gale Wings | Tailwind, Brave Bird, Flare Blitz, Protect | Põe Tailwind com prioridade, se o primeiro cair.
Garchomp @ Lum Berry | Rough Skin | Earthquake, Rock Slide, Dragon Claw, Protect | Speed média: com Tailwind, passa na frente dos rápidos.
Tyranitar @ Assault Vest | Sand Stream | Rock Slide, Crunch, Low Kick, Ice Punch | Lento e forte: com Tailwind, consegue bater antes.
Sylveon @ Choice Specs | Pixilate | Hyper Voice, Moonblast, Shadow Ball, Psyshock | Lento e forte: com Tailwind, consegue bater antes.
Gengar @ Life Orb | Levitate | Shadow Ball, Sludge Bomb, Will-O-Wisp, Protect | Ameaça desde o primeiro turno, mesmo sem Tailwind.`],
    [D, `Whimsicott @ Focus Sash | Prankster | Tailwind, Encore, Moonblast, Protect | Põe Tailwind com prioridade.
Pelipper @ Sitrus Berry | Drizzle | Tailwind, Hurricane, Weather Ball, Protect | Segunda chance de Tailwind, se o primeiro cair.
Garchomp @ Lum Berry | Rough Skin | Earthquake, Rock Slide, Dragon Claw, Protect | Speed média: com Tailwind, passa na frente dos rápidos.
Tyranitar @ Assault Vest | Sand Stream | Rock Slide, Crunch, Low Kick, Ice Punch | Lento e forte: com Tailwind, consegue bater antes.
Sylveon @ Choice Specs | Pixilate | Hyper Voice, Shadow Ball, Psyshock, Quick Attack | Lento e forte: com Tailwind, consegue bater antes.
Gengar @ Life Orb | Cursed Body | Shadow Ball, Sludge Bomb, Will-O-Wisp, Protect | Ameaça desde o primeiro turno, mesmo sem Tailwind.`],
    [D, `Zapdos @ Sitrus Berry | Pressure | Tailwind, Thunderbolt, Heat Wave, Protect | Põe Tailwind e já ameaça os Water e os Flying.
Suicune @ Leftovers | Pressure | Tailwind, Scald, Ice Beam, Protect | Segunda chance de Tailwind, se o primeiro cair.
Garchomp @ Life Orb | Sand Veil | Earthquake, Rock Slide, Dragon Claw, Protect | Speed média: com Tailwind, passa na frente dos rápidos.
Tyranitar @ Chople Berry | Sand Stream | Rock Slide, Crunch, Low Kick, Protect | Lento e forte: com Tailwind, consegue bater antes.
Metagross @ Lum Berry | Clear Body | Meteor Mash, Zen Headbutt, Bullet Punch, Protect | Lento e forte: com Tailwind, consegue bater antes.
Hitmontop @ Focus Sash | Intimidate | Fake Out, Close Combat, Wide Guard, Detect | Dá um turno livre a quem põe Tailwind, com Fake Out.`],
    [D, `Zapdos @ Sitrus Berry | Pressure | Tailwind, Thunderbolt, Heat Wave, Protect | Põe Tailwind e já ameaça os Water e os Flying.
Suicune @ Leftovers | Pressure | Tailwind, Surf, Ice Beam, Protect | Segunda chance de Tailwind, se o primeiro cair.
Garchomp @ Life Orb | Sand Veil | Earthquake, Rock Slide, Dragon Claw, Protect | Speed média: com Tailwind, passa na frente dos rápidos.
Tyranitar @ Chople Berry | Sand Stream | Rock Slide, Crunch, Low Kick, Protect | Lento e forte: com Tailwind, consegue bater antes.
Metagross @ Lum Berry | Clear Body | Meteor Mash, Zen Headbutt, Bullet Punch, Protect | Lento e forte: com Tailwind, consegue bater antes.
Hitmontop @ Focus Sash | Intimidate | Fake Out, Close Combat, Sucker Punch, Detect | Dá um turno livre a quem põe Tailwind, com Fake Out.`],
  ],
  telas: [
    [S, `Grimmsnarl @ Light Clay | Prankster | Reflect, Light Screen, Spirit Break, Taunt | Põe as duas telas com prioridade.
Dragonite @ Lum Berry | Multiscale | Dragon Dance, Outrage, Extreme Speed, Earthquake | Sobe os stats atrás das telas e varre.
Volcarona @ Heavy-Duty Boots | Flame Body | Quiver Dance, Fiery Dance, Bug Buzz, Giga Drain | Sobe os stats atrás das telas e varre.
Gyarados @ Leftovers | Intimidate | Dragon Dance, Waterfall, Earthquake, Taunt | Sobe os stats atrás das telas e varre.
Garchomp @ Leftovers | Rough Skin | Swords Dance, Earthquake, Dragon Claw, Fire Blast | Sobe os stats atrás das telas e varre.
Scizor @ Life Orb | Technician | Swords Dance, Bullet Punch, U-turn, X-Scissor | Fecha a partida com golpes de prioridade.`],
    [S, `Espeon @ Light Clay | Synchronize | Reflect, Light Screen, Psychic, Toxic | Põe as duas telas e abre caminho.
Dragonite @ Lum Berry | Inner Focus | Dragon Dance, Outrage, Extreme Speed, Earthquake | Sobe os stats atrás das telas e varre.
Lucario @ Life Orb | Inner Focus | Swords Dance, Close Combat, Extreme Speed, Crunch | Fecha a partida com golpes de prioridade.
Gyarados @ Leftovers | Intimidate | Dragon Dance, Waterfall, Stone Edge, Earthquake | Sobe os stats atrás das telas e varre.
Garchomp @ Leftovers | Sand Veil | Swords Dance, Earthquake, Outrage, Fire Fang | Sobe os stats atrás das telas e varre.
Scizor @ Life Orb | Technician | Swords Dance, Bullet Punch, U-turn, Superpower | Fecha a partida com golpes de prioridade.`],
    [S, `Espeon @ Leftovers | Synchronize | Reflect, Light Screen, Psychic, Baton Pass | Põe as duas telas e abre caminho.
Salamence @ Leftovers | Intimidate | Dragon Dance, Earthquake, Rock Slide, Fire Blast | Sobe os stats atrás das telas e varre.
Heracross @ Leftovers | Guts | Swords Dance, Megahorn, Rock Slide, Brick Break | Sobe os stats atrás das telas e varre.
Gyarados @ Leftovers | Intimidate | Dragon Dance, Earthquake, Hidden Power, Double-Edge | Sobe os stats atrás das telas e varre.
Suicune @ Leftovers | Pressure | Calm Mind, Surf, Ice Beam, Rest | Sobe os stats atrás das telas e varre.
Metagross @ Leftovers | Clear Body | Agility, Meteor Mash, Earthquake, Explosion | Sobe os stats atrás das telas e varre.`],
    [S, `Meganium @ Leftovers || Reflect, Light Screen, Razor Leaf, Synthesis | Põe as duas telas e abre caminho.
Snorlax @ Leftovers || Curse, Body Slam, Earthquake, Rest | Sobe os stats atrás das telas e varre.
Marowak @ Thick Club || Swords Dance, Earthquake, Rock Slide, Hidden Power | Sobe os stats atrás das telas e varre.
Vaporeon @ Leftovers || Acid Armor, Surf, Ice Beam, Rest | Aguenta golpes físicos e especiais.
Machamp @ Leftovers || Curse, Cross Chop, Earthquake, Rest | Sobe os stats atrás das telas e varre.
Umbreon @ Leftovers || Charm, Pursuit, Moonlight, Toxic | Aguenta golpes físicos e especiais.`],
  ],
  armadilhas: [
    [S, `Garchomp @ Rocky Helmet | Rough Skin | Stealth Rock, Earthquake, Swords Dance, Dragon Claw | Abre com Stealth Rock e já ameaça varrer.
Skarmory @ Leftovers | Sturdy | Spikes, Whirlwind, Roost, Brave Bird | Põe Spikes e força trocas.
Gengar @ Leftovers | Cursed Body | Shadow Ball, Sludge Bomb, Will-O-Wisp, Taunt | Impede Rapid Spin por ser Ghost.
Excadrill @ Leftovers | Mold Breaker | Rapid Spin, Earthquake, Iron Head, Swords Dance | Tira as armadilhas do lado do time.
Scizor @ Leftovers | Technician | Bullet Punch, U-turn, Swords Dance, X-Scissor | Fecha a partida quando todos já perderam HP.
Dragonite @ Lum Berry | Multiscale | Dragon Dance, Outrage, Extreme Speed, Earthquake | Fecha a partida quando todos já perderam HP.`],
    [S, `Garchomp @ Leftovers | Rough Skin | Stealth Rock, Earthquake, Dragon Tail, Fire Blast | Põe Stealth Rock e força trocas.
Skarmory @ Leftovers | Sturdy | Spikes, Whirlwind, Roost, Brave Bird | Põe Spikes e força trocas.
Gengar @ Leftovers | Levitate | Shadow Ball, Sludge Bomb, Will-O-Wisp, Taunt | Impede Rapid Spin por ser Ghost.
Starmie @ Leftovers | Natural Cure | Rapid Spin, Scald, Recover, Ice Beam | Tira as armadilhas do lado do time.
Scizor @ Leftovers | Technician | Bullet Punch, U-turn, Swords Dance, Superpower | Fecha a partida quando todos já perderam HP.
Dragonite @ Lum Berry | Multiscale | Dragon Dance, Outrage, Extreme Speed, Earthquake | Fecha a partida quando todos já perderam HP.`],
    [S, `Swampert @ Leftovers | Torrent | Stealth Rock, Earthquake, Roar, Ice Beam | Põe Stealth Rock e força trocas.
Skarmory @ Leftovers | Keen Eye | Spikes, Whirlwind, Roost, Drill Peck | Põe Spikes e força trocas.
Gengar @ Leftovers | Levitate | Shadow Ball, Thunderbolt, Will-O-Wisp, Taunt | Impede Rapid Spin por ser Ghost.
Starmie @ Leftovers | Natural Cure | Rapid Spin, Surf, Recover, Ice Beam | Tira as armadilhas do lado do time.
Tyranitar @ Leftovers | Sand Stream | Crunch, Earthquake, Rock Slide, Dragon Dance | A areia dele soma com as armadilhas.
Metagross @ Lum Berry | Clear Body | Meteor Mash, Earthquake, Agility, Explosion | Fecha a partida quando todos já perderam HP.`],
    [S, `Skarmory @ Leftovers | Keen Eye | Spikes, Whirlwind, Rest, Drill Peck | Põe Spikes e força trocas.
Gengar @ Leftovers | Levitate | Thunderbolt, Ice Punch, Will-O-Wisp, Taunt | Impede Rapid Spin por ser Ghost.
Starmie @ Leftovers | Natural Cure | Rapid Spin, Surf, Recover, Ice Beam | Tira as armadilhas do lado do time.
Swampert @ Leftovers | Torrent | Earthquake, Roar, Ice Beam, Protect | Força trocas com Roar.
Tyranitar @ Leftovers | Sand Stream | Crunch, Earthquake, Rock Slide, Dragon Dance | A areia dele soma com as armadilhas.
Metagross @ Lum Berry | Clear Body | Meteor Mash, Earthquake, Agility, Explosion | Fecha a partida quando todos já perderam HP.`],
    [S, `Forretress @ Leftovers || Spikes, Rapid Spin, Explosion, Toxic | Põe Spikes e tira as do outro lado.
Skarmory @ Leftovers || Whirlwind, Drill Peck, Rest, Toxic | Força trocas com Whirlwind.
Gengar @ Leftovers || Thunderbolt, Ice Punch, Hypnosis, Destiny Bond | Impede Rapid Spin por ser Ghost.
Suicune @ Leftovers || Surf, Roar, Rest, Toxic | Força trocas com Roar.
Snorlax @ Leftovers || Curse, Body Slam, Earthquake, Rest | Fecha a partida quando todos já perderam HP.
Zapdos @ Leftovers || Thunderbolt, Drill Peck, Rest, Sleep Talk | Não leva dano de Spikes ao entrar.`],
  ],
  preparo: [
    [S, `Garchomp @ Focus Sash | Rough Skin | Stealth Rock, Earthquake, Swords Dance, Dragon Claw | Abre com Stealth Rock e já ameaça varrer.
Dragonite @ Lum Berry | Multiscale | Dragon Dance, Outrage, Extreme Speed, Earthquake | Sobe Attack e Speed e varre.
Volcarona @ Leftovers | Flame Body | Quiver Dance, Fiery Dance, Bug Buzz, Giga Drain | Sobe Sp. Atk, Sp. Def e Speed e varre.
Gyarados @ Leftovers | Intimidate | Dragon Dance, Waterfall, Earthquake, Taunt | Sobe Attack e Speed e varre.
Lucario @ Life Orb | Inner Focus | Swords Dance, Close Combat, Extreme Speed, Meteor Mash | Fecha a partida com golpes de prioridade.
Gengar @ Life Orb | Cursed Body | Nasty Plot, Shadow Ball, Sludge Bomb, Focus Blast | Sobe o Sp. Atk e abre buracos na defesa.`],
    [S, `Garchomp @ Focus Sash | Sand Veil | Stealth Rock, Earthquake, Swords Dance, Outrage | Abre com Stealth Rock e já ameaça varrer.
Dragonite @ Lum Berry | Inner Focus | Dragon Dance, Outrage, Extreme Speed, Earthquake | Sobe Attack e Speed e varre.
Infernape @ Life Orb | Blaze | Nasty Plot, Fire Blast, Close Combat, Mach Punch | Sobe o Sp. Atk e abre buracos na defesa.
Gyarados @ Leftovers | Intimidate | Dragon Dance, Waterfall, Earthquake, Taunt | Sobe Attack e Speed e varre.
Lucario @ Life Orb | Inner Focus | Swords Dance, Close Combat, Extreme Speed, Crunch | Fecha a partida com golpes de prioridade.
Jirachi @ Leftovers | Serene Grace | Calm Mind, Psychic, Thunderbolt, Substitute | Sobe Sp. Atk e Sp. Def e varre.`],
    [S, `Skarmory @ Leftovers | Keen Eye | Spikes, Taunt, Drill Peck, Whirlwind | Abre com Spikes para enfraquecer quem segura o time.
Salamence @ Leftovers | Intimidate | Dragon Dance, Earthquake, Rock Slide, Fire Blast | Sobe Attack e Speed e varre.
Tyranitar @ Lum Berry | Sand Stream | Dragon Dance, Rock Slide, Earthquake, Crunch | Sobe Attack e Speed e varre.
Heracross @ Salac Berry | Swarm | Swords Dance, Megahorn, Rock Slide, Substitute | Sobe o Attack e ganha Speed com a Berry.
Suicune @ Leftovers | Pressure | Calm Mind, Surf, Ice Beam, Rest | Sobe Sp. Atk e Sp. Def e varre.
Jirachi @ Leftovers | Serene Grace | Calm Mind, Psychic, Thunderbolt, Substitute | Sobe Sp. Atk e Sp. Def e varre.`],
    [S, `Forretress @ Leftovers || Spikes, Explosion, Rapid Spin, Toxic | Abre com Spikes para enfraquecer quem segura o time.
Snorlax @ Leftovers || Curse, Body Slam, Earthquake, Rest | Sobe Attack e Defense e varre.
Marowak @ Thick Club || Swords Dance, Earthquake, Rock Slide, Hidden Power | Com Swords Dance, é um dos golpes mais fortes da geração.
Heracross @ Leftovers || Curse, Megahorn, Earthquake, Rest | Sobe Attack e Defense e varre.
Scizor @ Leftovers || Swords Dance, Steel Wing, Hidden Power, Agility | Sobe Attack ou Speed e varre.
Machamp @ Leftovers || Curse, Cross Chop, Earthquake, Rest | Sobe Attack e Defense e varre.`],
  ],
  trocas: [
    [S, `Scizor @ Choice Band | Technician | U-turn, Bullet Punch, Knock Off, Close Combat | Sai batendo e fecha a partida com Bullet Punch.
Rotom Wash @ Leftovers | Levitate | Volt Switch, Hydro Pump, Will-O-Wisp, Protect | Sai batendo e segura Ground para o time.
Tornadus Therian @ Heavy-Duty Boots | Regenerator | Hurricane, U-turn, Knock Off, Taunt | Recupera HP cada vez que sai.
Landorus Therian @ Leftovers | Intimidate | Stealth Rock, Earthquake, U-turn, Stone Edge | Enfraquece o adversário cada vez que entra.
Slowking @ Heavy-Duty Boots | Regenerator | Surf, Future Sight, Slack Off, Thunder Wave | Recupera HP cada vez que sai.
Dragapult @ Choice Specs | Infiltrator | Shadow Ball, Draco Meteor, U-turn, Flamethrower | Entra sem levar dano e castiga quem ficou.`],
    [S, `Scizor @ Choice Band | Technician | U-turn, Bullet Punch, Superpower, Pursuit | Sai batendo e fecha a partida com Bullet Punch.
Rotom Wash @ Leftovers | Levitate | Volt Switch, Hydro Pump, Will-O-Wisp, Protect | Sai batendo e segura Ground para o time.
Tornadus Therian @ Life Orb | Regenerator | Hurricane, U-turn, Focus Blast, Taunt | Recupera HP cada vez que sai.
Landorus Therian @ Leftovers | Intimidate | Stealth Rock, Earthquake, U-turn, Stone Edge | Enfraquece o adversário cada vez que entra.
Magnezone @ Choice Specs | Magnet Pull | Volt Switch, Thunderbolt, Flash Cannon, Hidden Power | Prende e derruba os Steel.
Latios @ Life Orb | Levitate | Draco Meteor, Psyshock, Surf, Roost | Entra sem levar dano e castiga quem ficou.`],
    [S, `Scizor @ Choice Band | Technician | U-turn, Bullet Punch, X-Scissor, Iron Head | Sai batendo e fecha a partida com Bullet Punch.
Rotom Wash @ Leftovers | Levitate | Volt Switch, Hydro Pump, Will-O-Wisp, Protect | Sai batendo e segura Ground para o time.
Corviknight @ Leftovers | Pressure | U-turn, Roost, Defog, Brave Bird | Tira as armadilhas, que machucam quem troca muito.
Garchomp @ Rocky Helmet | Rough Skin | Stealth Rock, Earthquake, Dragon Claw, Fire Blast | Põe Stealth Rock para castigar as trocas do outro lado.
Slowbro @ Heavy-Duty Boots | Regenerator | Scald, Thunder Wave, Slack Off, Future Sight | Recupera HP cada vez que sai.
Dragapult @ Choice Specs | Infiltrator | Shadow Ball, Draco Meteor, U-turn, Flamethrower | Entra sem levar dano e castiga quem ficou.`],
    [S, `Scizor @ Choice Band | Technician | U-turn, Bullet Punch, Superpower, Pursuit | Sai batendo e fecha a partida com Bullet Punch.
Gliscor @ Leftovers | Hyper Cutter | U-turn, Earthquake, Roost, Stealth Rock | Põe Stealth Rock para castigar as trocas do outro lado.
Jirachi @ Choice Scarf | Serene Grace | U-turn, Iron Head, Ice Punch, Trick | Sai batendo mais rápido que quase todos.
Celebi @ Leftovers | Natural Cure | U-turn, Grass Knot, Recover, Thunder Wave | Cura o próprio status cada vez que sai.
Starmie @ Leftovers | Natural Cure | Rapid Spin, Surf, Recover, Thunderbolt | Tira as armadilhas, que machucam quem troca muito.
Heatran @ Leftovers | Flash Fire | Lava Plume, Earth Power, Toxic, Protect | Entra nos golpes Fire dirigidos ao Scizor.`],
  ],
  stall: [
    [S, `Blissey @ Heavy-Duty Boots | Natural Cure | Soft-Boiled, Seismic Toss, Thunder Wave, Stealth Rock | Aguenta golpes especiais.
Skarmory @ Leftovers | Sturdy | Spikes, Whirlwind, Roost, Body Press | Aguenta golpes físicos e deixa Spikes.
Toxapex @ Black Sludge | Regenerator | Toxic, Recover, Haze, Baneful Bunker | Apaga com Haze os stats que o adversário subiu.
Clefable @ Leftovers | Unaware | Wish, Protect, Moonblast, Calm Mind | Ignora os stats que o adversário subiu e cura o time.
Gliscor @ Toxic Orb | Poison Heal | Earthquake, Substitute, Protect, Knock Off | Recupera HP todo turno e não pega outro status.
Corviknight @ Leftovers | Pressure | Defog, Roost, U-turn, Brave Bird | Tira as armadilhas do lado do time.`],
    [S, `Chansey @ Eviolite | Natural Cure | Soft-Boiled, Seismic Toss, Toxic, Stealth Rock | Aguenta golpes especiais.
Skarmory @ Leftovers | Sturdy | Spikes, Whirlwind, Roost, Brave Bird | Aguenta golpes físicos e deixa Spikes.
Quagsire @ Leftovers | Unaware | Recover, Scald, Earthquake, Toxic | Ignora os stats que o adversário subiu.
Gliscor @ Toxic Orb | Poison Heal | Earthquake, Toxic, Protect, Roost | Recupera HP todo turno e não pega outro status.
Tentacruel @ Black Sludge | Clear Body | Rapid Spin, Toxic Spikes, Scald, Protect | Tira as armadilhas do lado do time.
Amoonguss @ Black Sludge | Regenerator | Spore, Giga Drain, Clear Smog, Protect | Recupera HP cada vez que sai.`],
    [S, `Blissey @ Leftovers | Natural Cure | Soft-Boiled, Ice Beam, Toxic, Aromatherapy | Aguenta golpes especiais e cura o time.
Skarmory @ Leftovers | Keen Eye | Spikes, Whirlwind, Rest, Drill Peck | Aguenta golpes físicos e deixa Spikes.
Gengar @ Leftovers | Levitate | Will-O-Wisp, Thunderbolt, Taunt, Ice Punch | Impede Rapid Spin por ser Ghost.
Swampert @ Leftovers | Torrent | Earthquake, Ice Beam, Protect, Toxic | Segura Rock, Fire e Electric para o time.
Milotic @ Leftovers | Marvel Scale | Recover, Surf, Ice Beam, Toxic | Segura Fire e Water para o time.
Claydol @ Leftovers | Levitate | Rapid Spin, Earthquake, Psychic, Rest | Tira as armadilhas do lado do time.`],
    [S, `Blissey @ Leftovers || Soft-Boiled, Heal Bell, Toxic, Light Screen | Aguenta golpes especiais e cura o time.
Skarmory @ Leftovers || Whirlwind, Drill Peck, Rest, Toxic | Aguenta os golpes físicos por todos.
Forretress @ Leftovers || Spikes, Rapid Spin, Toxic, Explosion | Põe Spikes e tira as do outro lado.
Suicune @ Leftovers || Surf, Roar, Rest, Toxic | Segura Fire e Water para o time.
Umbreon @ Leftovers || Moonlight, Charm, Toxic, Pursuit | Desgasta sem deixar o adversário fugir de graça.
Miltank @ Leftovers || Milk Drink, Heal Bell, Body Slam, Growl | Cura a si e o status do time.`],
  ],
  perish: [
    [D, `Gengar Mega @ Gengarite | Shadow Tag | Perish Song, Protect, Will-O-Wisp, Shadow Ball | Prende os dois adversários e começa a contagem.
Primarina @ Sitrus Berry | Torrent | Perish Song, Protect, Moonblast, Icy Wind | Segunda opção para começar a contagem.
Incineroar @ Safety Goggles | Intimidate | Fake Out, U-turn, Protect, Flare Blitz | Gasta turnos com Fake Out.
Amoonguss @ Rocky Helmet | Regenerator | Spore, Rage Powder, Protect, Giga Drain | Gasta turnos com Spore e atrai os golpes.
Whimsicott @ Leftovers | Prankster | Encore, Taunt, Protect, Moonblast | Repete o golpe do adversário e gasta turnos.
Garchomp @ Life Orb | Rough Skin | Earthquake, Rock Slide, Dragon Claw, Protect | Resolve a partida quando a contagem não cabe.`],
    [D, `Gengar Mega @ Gengarite | Shadow Tag | Perish Song, Protect, Will-O-Wisp, Shadow Ball | Prende os dois adversários e começa a contagem.
Politoed @ Sitrus Berry | Drizzle | Perish Song, Protect, Encore, Icy Wind | Segunda opção para começar a contagem.
Scrafty @ Lum Berry | Intimidate | Fake Out, Drain Punch, Crunch, Detect | Gasta turnos com Fake Out.
Amoonguss @ Rocky Helmet | Regenerator | Spore, Rage Powder, Protect, Giga Drain | Gasta turnos com Spore e atrai os golpes.
Whimsicott @ Leftovers | Prankster | Encore, Taunt, Protect, Moonblast | Repete o golpe do adversário e gasta turnos.
Garchomp @ Life Orb | Rough Skin | Earthquake, Rock Slide, Dragon Claw, Protect | Resolve a partida quando a contagem não cabe.`],
    [D, `Gothitelle @ Sitrus Berry | Shadow Tag | Trick Room, Heal Pulse, Protect, Psychic | Prende os dois adversários.
Politoed @ Leftovers | Drizzle | Perish Song, Protect, Encore, Icy Wind | Começa a contagem.
Primarina @ Lum Berry | Torrent | Perish Song, Protect, Moonblast, Hyper Voice | Segunda opção para começar a contagem.
Incineroar @ Safety Goggles | Intimidate | Fake Out, U-turn, Protect, Flare Blitz | Gasta turnos com Fake Out.
Amoonguss @ Rocky Helmet | Regenerator | Spore, Rage Powder, Protect, Giga Drain | Gasta turnos com Spore e atrai os golpes.
Garchomp @ Life Orb | Rough Skin | Earthquake, Rock Slide, Dragon Claw, Protect | Resolve a partida quando a contagem não cabe.`],
    [S, `Murkrow @ Leftovers | Insomnia | Mean Look, Perish Song, Protect, Night Shade | Prende com Mean Look e começa a contagem.
Misdreavus @ Leftovers | Levitate | Mean Look, Perish Song, Protect, Shadow Ball | Prende com Mean Look e começa a contagem.
Politoed @ Leftovers | Water Absorb | Perish Song, Protect, Surf, Hypnosis | Obriga o adversário a trocar mesmo sem prender.
Umbreon @ Leftovers | Synchronize | Mean Look, Baton Pass, Moonlight, Taunt | Prende e passa a prisão com Baton Pass.
Skarmory @ Leftovers | Keen Eye | Spikes, Whirlwind, Rest, Drill Peck | Põe Spikes, que castigam cada troca.
Blissey @ Leftovers | Natural Cure | Soft-Boiled, Ice Beam, Toxic, Aromatherapy | Aguenta golpes especiais e cura o time.`],
    [S, `Misdreavus @ Leftovers || Mean Look, Perish Song, Protect, Shadow Ball | Prende com Mean Look e começa a contagem.
Lapras @ Leftovers || Perish Song, Protect, Surf, Ice Beam | Obriga o adversário a trocar mesmo sem prender.
Umbreon @ Leftovers || Mean Look, Baton Pass, Moonlight, Charm | Prende e passa a prisão com Baton Pass.
Politoed @ Leftovers || Perish Song, Protect, Surf, Hypnosis | Obriga o adversário a trocar mesmo sem prender.
Forretress @ Leftovers || Spikes, Rapid Spin, Explosion, Toxic | Põe Spikes, que castigam cada troca.
Snorlax @ Leftovers || Curse, Body Slam, Earthquake, Rest | Resolve a partida quando a contagem não cabe.`],
  ],
  'baton-pass': [
    [S, `Scolipede @ Leftovers | Speed Boost | Swords Dance, Protect, Baton Pass, Earthquake | Ganha Speed todo turno e passa com Swords Dance.
Espeon @ Leftovers | Magic Bounce | Calm Mind, Baton Pass, Psyshock, Morning Sun | Devolve Taunt e Roar antes de passar.
Vaporeon @ Leftovers | Water Absorb | Acid Armor, Baton Pass, Scald, Protect | Passa Defense em dobro.
Dragonite @ Leftovers | Multiscale | Dragon Claw, Extreme Speed, Earthquake, Roost | Recebe Attack e Speed e varre.
Heatran @ Leftovers | Flash Fire | Magma Storm, Earth Power, Stealth Rock, Substitute | Recebe Sp. Atk e varre.
Gliscor @ Toxic Orb | Poison Heal | Earthquake, Roost, Knock Off, Protect | Recebe Attack e Speed e varre.`],
    [S, `Espeon @ Leftovers | Magic Bounce | Calm Mind, Baton Pass, Psyshock, Morning Sun | Devolve Taunt e Roar antes de passar.
Blaziken @ Leftovers | Speed Boost | Swords Dance, Protect, Baton Pass, Flare Blitz | Ganha Speed todo turno e passa com Swords Dance.
Vaporeon @ Leftovers | Water Absorb | Acid Armor, Baton Pass, Scald, Protect | Passa Defense em dobro.
Dragonite @ Leftovers | Multiscale | Dragon Claw, Extreme Speed, Earthquake, Roost | Recebe Attack e Speed e varre.
Heatran @ Leftovers | Flash Fire | Magma Storm, Earth Power, Stealth Rock, Substitute | Recebe Sp. Atk e varre.
Garchomp @ Leftovers | Rough Skin | Earthquake, Dragon Claw, Stone Edge, Substitute | Recebe Attack e Speed e varre.`],
    [S, `Ninjask @ Leftovers | Speed Boost | Swords Dance, Protect, Substitute, Baton Pass | Ganha Speed todo turno e passa com Swords Dance.
Vaporeon @ Leftovers | Water Absorb | Acid Armor, Baton Pass, Surf, Protect | Passa Defense em dobro.
Celebi @ Leftovers | Natural Cure | Calm Mind, Baton Pass, Recover, Psychic | Passa Sp. Atk e Sp. Def.
Marowak @ Thick Club | Rock Head | Earthquake, Double-Edge, Rock Slide, Swords Dance | Recebe Attack e Speed e varre.
Metagross @ Leftovers | Clear Body | Meteor Mash, Earthquake, Rock Slide, Explosion | Não perde stats para Intimidate depois de receber.
Zapdos @ Leftovers | Pressure | Thunderbolt, Drill Peck, Thunder Wave, Rest | Recebe Sp. Atk e varre.`],
    [S, `Girafarig @ Leftovers || Agility, Baton Pass, Psychic, Thunderbolt | Passa Speed em dobro.
Scizor @ Leftovers || Swords Dance, Agility, Baton Pass, Steel Wing | Passa Attack ou Speed.
Vaporeon @ Leftovers || Acid Armor, Baton Pass, Surf, Ice Beam | Passa Defense em dobro.
Marowak @ Thick Club || Earthquake, Rock Slide, Hidden Power, Swords Dance | Recebe Attack e Speed e varre.
Snorlax @ Leftovers || Body Slam, Earthquake, Rest, Curse | Recebe Attack e Speed e varre.
Zapdos @ Leftovers || Thunderbolt, Drill Peck, Rest, Sleep Talk | Recebe Sp. Atk e varre.`],
  ],
  redirecionar: [
    [D, `Amoonguss @ Rocky Helmet | Regenerator | Rage Powder, Spore, Giga Drain, Protect | Atrai os golpes e ameaça com Spore.
Clefairy @ Eviolite | Friend Guard | Follow Me, Helping Hand, Moonblast, Protect | Atrai os golpes, e o parceiro leva menos dano.
Dragonite @ Weakness Policy | Multiscale | Dragon Dance, Extreme Speed, Earthquake, Protect | Sobe os stats enquanto o parceiro atrai os golpes.
Volcarona @ Lum Berry | Flame Body | Quiver Dance, Heat Wave, Giga Drain, Protect | Sobe os stats enquanto o parceiro atrai os golpes.
Kingambit @ Life Orb | Defiant | Swords Dance, Kowtow Cleave, Sucker Punch, Protect | Sobe os stats enquanto o parceiro atrai os golpes.
Gastrodon @ Leftovers | Storm Drain | Earth Power, Ice Beam, Recover, Protect | Atrai todos os golpes Water sem gastar o turno.`],
    [D, `Amoonguss @ Rocky Helmet | Regenerator | Rage Powder, Spore, Giga Drain, Protect | Atrai os golpes e ameaça com Spore.
Clefairy @ Eviolite | Friend Guard | Follow Me, Helping Hand, Thunder Wave, Protect | Atrai os golpes, e o parceiro leva menos dano.
Dragonite @ Lum Berry | Multiscale | Dragon Dance, Extreme Speed, Dragon Claw, Protect | Sobe os stats enquanto o parceiro atrai os golpes.
Volcarona @ Sitrus Berry | Flame Body | Quiver Dance, Heat Wave, Giga Drain, Protect | Sobe os stats enquanto o parceiro atrai os golpes.
Tyranitar @ Life Orb | Sand Stream | Dragon Dance, Rock Slide, Crunch, Protect | Sobe os stats enquanto o parceiro atrai os golpes.
Gastrodon @ Leftovers | Storm Drain | Earth Power, Ice Beam, Recover, Protect | Atrai todos os golpes Water sem gastar o turno.`],
    [D, `Togetic @ Leftovers | Serene Grace | Follow Me, Wish, Protect, Thunder Wave | Atrai os golpes e cura os parceiros.
Clefable @ Sitrus Berry | Cute Charm | Follow Me, Ice Beam, Protect, Thunderbolt | Atrai os golpes e bate nos turnos livres.
Salamence @ Lum Berry | Intimidate | Dragon Dance, Earthquake, Rock Slide, Protect | Sobe os stats enquanto o parceiro atrai os golpes.
Tyranitar @ Hard Stone | Sand Stream | Dragon Dance, Rock Slide, Crunch, Protect | Sobe os stats enquanto o parceiro atrai os golpes.
Suicune @ Mystic Water | Pressure | Calm Mind, Surf, Ice Beam, Protect | Sobe os stats enquanto o parceiro atrai os golpes.
Marowak @ Thick Club | Lightning Rod | Earthquake, Rock Slide, Swords Dance, Protect | Atrai os golpes Electric sem gastar o turno.`],
  ],
  gravity: [
    [D, `Clefable @ Sitrus Berry | Magic Guard | Gravity, Follow Me, Moonblast, Protect | Põe Gravity e atrai os golpes.
Landorus @ Life Orb | Sheer Force | Earth Power, Sludge Bomb, Rock Slide, Protect | Com Gravity, acerta Flying e Levitate com Ground.
Garchomp @ Choice Scarf | Rough Skin | Earthquake, Rock Slide, Dragon Claw, Stone Edge | Com Gravity, acerta Flying e Levitate com Ground.
Venusaur @ Focus Sash | Chlorophyll | Sleep Powder, Sludge Bomb, Giga Drain, Protect | Com Gravity, Sleep Powder não erra.
Porygon2 @ Eviolite | Download | Trick Room, Recover, Thunder, Blizzard | Com Gravity, Thunder e Blizzard não erram.
Incineroar @ Safety Goggles | Intimidate | Fake Out, U-turn, Protect, Flare Blitz | Dá um turno livre a quem põe Gravity, com Fake Out.`],
    [D, `Clefable @ Sitrus Berry | Magic Guard | Gravity, Follow Me, Ice Beam, Protect | Põe Gravity e atrai os golpes.
Bronzong @ Leftovers | Heatproof | Gravity, Hypnosis, Gyro Ball, Explosion | Põe Gravity, e Hypnosis passa a acertar sempre.
Garchomp @ Choice Scarf | Sand Veil | Earthquake, Rock Slide, Dragon Claw, Stone Edge | Com Gravity, acerta Flying e Levitate com Ground.
Mamoswine @ Life Orb | Oblivious | Earthquake, Rock Slide, Ice Shard, Protect | Com Gravity, acerta Flying e Levitate com Ground.
Venusaur @ Focus Sash | Overgrow | Sleep Powder, Sludge Bomb, Leaf Storm, Protect | Com Gravity, Sleep Powder não erra.
Zapdos @ Lum Berry | Pressure | Thunder, Heat Wave, Roost, Protect | Com Gravity, Thunder e Heat Wave não erram.`],
  ],
};
