/* Módulo: dados (dimensões, personagens, upgrades, habilidades, itens, conquistas) */
/* ============================================================
   Rick and Morty — Multiverse Chaos v2.0
   Jogo de ação/plataforma em Canvas 2D — JavaScript puro.
   Portal gun como mecânica central, 6 dimensões, chefões,
   upgrades, personagens desbloqueáveis, modo infinito,
   conquistas e salvamento automático (localStorage).
   Uso particular, sem fins comerciais (fan game).
   ============================================================ */
'use strict';
const $ = id => document.getElementById(id);
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const lerp = (a,b,t)=>a+(b-a)*t;
const rand = (a,b)=>a+Math.random()*(b-a);
const irand = (a,b)=>Math.floor(rand(a,b+1));
const choice = arr=>arr[Math.floor(Math.random()*arr.length)];
const dist2 = (x1,y1,x2,y2)=>(x1-x2)*(x1-x2)+(y1-y2)*(y1-y2);
const W=960,H=540,GROUND_Y=470;

/* ---------------- Dados do jogo ---------------- */
const LEVELS=[
 {name:'Terra C-137',sub:'Subúrbio sob invasão Gromflomite',emoji:'🏠',width:3400,grav:1,root:110,
  sky:['#0e3a4a','#1b7f79','#f2b879'],far:'#123c46',near:'#0a2a33',ground:'#2e5d3a',plat:'#3f7d4c',accent:'#7CFC00',
  foes:['walker','flyer','shooter'],foeName:'Gromflomite',boss:'Capitão Gromflomite',bossEmoji:'🪰',bossStyle:'bug',
  mech:'Tutorial vivo: Q/E colocam portais. Atravesse, desvie e atire através deles!',
  intro:[['Rick','Morty, os Gromflomites invadiram a garagem. *arroto* De novo.'],['Morty','A-ah, Rick, eu só queria ver TV!'],['Rick','Menos choro, mais portal. Q e E, Morty. Q e E!']],
  bossLine:['Capitão Gromflomite','RICK SANCHEZ! Você está preso por crimes contra a Federação!']},
 {name:'Cidadela dos Ricks',sub:'Cidade cósmica de Ricks renegados',emoji:'🏙',width:3600,grav:1,root:98,
  sky:['#1a0b38','#5b2a86','#ff8c42'],far:'#2a1450',near:'#1c0d38',ground:'#3a2a5e',plat:'#54408a',accent:'#ff5cd0',
  foes:['shooter','flyer','charger','shielded'],foeName:'Rick Renegado',boss:'Presidente Morty Sombrio',bossEmoji:'🎩',bossStyle:'morty',
  mech:'Interruptores abrem barreiras. Um tiro bem dado — ou um portal esperto — resolve.',
  intro:[['Rick','Cidadela dos Ricks. Milhares de eus, e nenhum presta.'],['Morty','Isso inclui você, Rick?'],['Rick','Especialmente eu, Morty. Anda logo.']],
  bossLine:['Presidente Morty','Você nunca entendeu, Rick… Mortys cansaram de ser escudo.']},
 {name:'Planeta Gazorpazorp',sub:'Deserto de guerreiros musculosos',emoji:'🏜',width:3800,grav:.82,root:87.3,
  sky:['#3a1408','#b84a1e','#ffd94d'],far:'#6e2c12',near:'#4a1c0a',ground:'#8a5a2a',plat:'#a8743a',accent:'#ffb03a',
  foes:['charger','walker','tank'],foeName:'Gazorpiano',boss:'Rei Gazorpazorp',bossEmoji:'👑',bossStyle:'king',
  mech:'Gravidade baixa: pule alto, plane no dash e cuidado com as investidas telegrafadas.',
  intro:[['Summer','Gazorpazorp? Sério? Esse lugar é um pesadelo machista.'],['Rick','E cheio de sementes megagenéticas, Summer. Prioridades.']],
  bossLine:['Rei Gazorpazorp','PEQUENO HUMANO! O REI EXIGE UM DUELO!']},
 {name:'Dimensão Pickle',sub:'Esgotos, ratos e um picles furioso',emoji:'🥒',width:3800,grav:1.05,root:82.4,
  sky:['#061f10','#14532d','#7CFC00'],far:'#0c3319',near:'#07240f',ground:'#1e4d2a',plat:'#2c6b3a',accent:'#b6ff5e',
  foes:['exploder','walker','flyer'],foeName:'Rato de Esgoto',boss:'Pickle Rick Mutante',bossEmoji:'🥒',bossStyle:'pickle',
  mech:'Inimigos explosivos e poças de ácido. Exploda-os de longe — ou teleporte a explosão.',
  intro:[['Morty','Rick… você virou um picles de novo?!'],['Rick','Eu sou um picles, Morty! O picles mais perigoso do esgoto!']],
  bossLine:['Pickle Rick','EU SOU UM PICLES! E VOCÊ É O ALMOÇO!']},
 {name:'Anatomy Park',sub:'Dentro do corpo de um sem-teto espacial',emoji:'🫀',width:4000,grav:.9,root:92.5,
  sky:['#2b0714','#7a1230','#ff7a9e'],far:'#4a0d22',near:'#33081a',ground:'#6e1e3a',plat:'#8f2c4e',accent:'#ff5c8a',
  foes:['flyer','spitter','walker','healer'],foeName:'Bactéria',boss:'Hepatite C Colossal',bossEmoji:'🦠',bossStyle:'virus',
  mech:'Chão elástico e vírus voadores. Use a lentidão temporal (V) nos enxames.',
  intro:[['Rick','Anatomy Park, Morty. O parque dentro de um corpo. Ideia minha, patente pendente.'],['Morty','Isso é nojento, Rick! Tá tudo pulsando!']],
  bossLine:['Hepatite C','EU SOU A DOENÇA. E O PARQUE É MEU!']},
 {name:'Dimensão Cronenberg',sub:'A Terra que deu muito, muito errado',emoji:'🧟',width:4200,grav:1,root:73.4,
  sky:['#0a0f1e','#24304f','#5e7a4a'],far:'#16203a',near:'#0d1526',ground:'#2c3a26',plat:'#41543a',accent:'#a8ff3e',
  foes:['charger','spitter','tank','exploder','shooter','portalist','shielded','healer'],foeName:'Cronenberg',boss:'Rick Cronenberg Supremo',bossEmoji:'🧬',bossStyle:'cronen',
  mech:'Tudo ao mesmo tempo. Use cada gadget que você comprou. Boa sorte, Morty.',
  intro:[['Rick','Dimensão Cronenberg. A gente estragou esse mundo e fugiu, lembra?'],['Morty','Eu tento esquecer todo dia, Rick!'],['Rick','Pois hoje a gente conserta. Ou piora. Cinquenta-cinquenta.']],
  bossLine:['Rick Cronenberg','*arroto* Eu sou você, Rick. Só que honesto.']},
];
const CHARACTERS=[
 {id:'rick',name:'Rick Sanchez',emoji:'🧪',unlock:0,desc:'Equilibrado e genial. Dano +10%, energia regenera rápido.',special:'Sobrecarga Portal: explosão interdimensional ao redor',dmg:1.1,speed:1,hp:0,regen:1.4,jumps:2},
 {id:'morty',name:'Morty Smith',emoji:'😰',unlock:1,desc:'Nervoso, mas ágil: +12% velocidade e pulo triplo. Desbloqueia ao vencer a Dimensão 1.',special:'Pânico Controlado: invencível e veloz por 3s',dmg:.9,speed:1.12,hp:0,regen:1,jumps:3},
 {id:'summer',name:'Summer Smith',emoji:'🔥',unlock:3,desc:'Sem paciência pra alien: dano +25%. Desbloqueia ao vencer a Dimensão 3.',special:'Fúria Adolescente: dano dobrado por 6s',dmg:1.25,speed:1.05,hp:0,regen:1,jumps:2},
 {id:'beth',name:'Beth Smith',emoji:'🐴',unlock:2,desc:'Cirurgiã de cavalos e atiradora nata: críticos +15%. Desbloqueia ao vencer a Dimensão 2.',special:'Cirurgia de Campo: cura total e energia cheia',dmg:1.05,speed:1,hp:1,regen:1,jumps:2,crit:.15},
 {id:'poopy',name:'Mr. Poopybutthole',emoji:'🎩',unlock:5,desc:'Ooh wee! +2 corações e regeneração de vida lenta. Desbloqueia ao vencer a Dimensão 5.',special:'Ooh Wee!: cura 3 corações e ganha flurbos',dmg:1,speed:.95,hp:2,regen:1.2,jumps:2},
];
const UPGRADES=[
 {id:'dmg',name:'Arma de Raios Mk.II',emoji:'🔫',desc:'+18% de dano por nível',max:5,base:60},
 {id:'hp',name:'Coração Extra (clonado)',emoji:'❤',desc:'+1 coração máximo por nível',max:4,base:80},
 {id:'energy',name:'Bateria de Matéria Escura',emoji:'🔋',desc:'+25 energia máxima e regeneração',max:5,base:50},
 {id:'dash',name:'Botas Antigravidade',emoji:'🥾',desc:'Dash recarrega 18% mais rápido',max:4,base:45},
 {id:'magnet',name:'Ímã de Flurbos',emoji:'🧲',desc:'Atrai coletáveis de mais longe',max:4,base:40},
 {id:'drone',name:'Drone de Combate',emoji:'🛸',desc:'Drone orbital que atira nos inimigos',max:3,base:120},
 {id:'meeseeks',name:'Caixa de Meeseeks+',emoji:'📦',desc:'Meeseeks dura mais e atira mais rápido',max:4,base:70},
 {id:'shield',name:'Escudo de Plasma',emoji:'🛡',desc:'Escudo (C) consome menos energia',max:4,base:55},
];
const ACHIEVEMENTS=[
 {id:'first',name:'Primeiro Sangue Alienígena',desc:'Derrote seu primeiro inimigo',emoji:'👽'},
 {id:'k50',name:'Exterminador Dimensional',desc:'Derrote 50 inimigos no total',emoji:'💀'},
 {id:'k250',name:'Ameaça Multiversal',desc:'Derrote 250 inimigos no total',emoji:'☠'},
 {id:'portal20',name:'Pensa com Portais',desc:'Atravesse portais 20 vezes',emoji:'🌀'},
 {id:'boss1',name:'Caçador de Chefões',desc:'Derrote seu primeiro chefão',emoji:'👑'},
 {id:'boss6',name:'Salvador do Multiverso',desc:'Vença as 6 dimensões',emoji:'🏆'},
 {id:'combo10',name:'Combo x10',desc:'Alcance um combo de 10',emoji:'🔥'},
 {id:'rich',name:'Magnata de Flurbos',desc:'Acumule 500 flurbos de uma vez',emoji:'⬢'},
 {id:'arcade5',name:'Sobrevivente Infinito',desc:'Chegue à onda 5 do Modo Infinito',emoji:'♾'},
 {id:'flawless',name:'Sem um Arranhão',desc:'Vença uma dimensão sem morrer',emoji:'✨'},
 {id:'chars',name:'Família Completa',desc:'Desbloqueie todos os personagens',emoji:'🧬'},
 {id:'meeseeks',name:'Olha pra Mim!',desc:'Invoque um Meeseeks',emoji:'📦'},
 {id:'special',name:'Habilidade Especial',desc:'Use a habilidade especial de um personagem (F)',emoji:'⭐'},
 {id:'crystals',name:'Caçador de Cristais',desc:'Colete 9 cristais dimensionais secretos',emoji:'💎'},
 {id:'item',name:'Preparado pra Tudo',desc:'Use um item do inventário',emoji:'🎒'},
 {id:'skilltree',name:'Mente Brilhante',desc:'Desbloqueie 4 nós da árvore de habilidades',emoji:'🌳'},
 {id:'crit',name:'Crítico!',desc:'Acerte um golpe crítico',emoji:'💥'},
];
const QUIPS=['Wubba lubba dub dub!','*arroto* Fácil demais.','Isso aí, Morty!','Ciência, bebê!','Sem tempo pra chorar!','Get schwifty!','Aí sim!','Dimensionado!'];
const SKILLS=[
 {id:'dmg1',name:'Calibragem de Raios',emoji:'🔫',tier:1,req:null,desc:'+12% de dano'},
 {id:'crit1',name:'Olho Clínico',emoji:'🎯',tier:1,req:null,desc:'+10% de chance crítica'},
 {id:'portal1',name:'Portal Estendido',emoji:'🌀',tier:1,req:null,desc:'+35% de alcance da portal gun'},
 {id:'energy1',name:'Fluxo de Matéria Escura',emoji:'🔋',tier:1,req:null,desc:'+40% regeneração de energia'},
 {id:'dmg2',name:'Raios Sobrecarregados',emoji:'⚡',tier:2,req:'dmg1',desc:'+18% de dano e tiros aplicam lentidão'},
 {id:'crit2',name:'Ponto Fraco',emoji:'💥',tier:2,req:'crit1',desc:'Críticos causam 2,6x de dano'},
 {id:'portal2',name:'Dobra Espacial',emoji:'🌌',tier:2,req:'portal1',desc:'Atravessar portal restaura energia e dá impulso'},
 {id:'speed1',name:'Reflexos Smith',emoji:'🏃',tier:2,req:'energy1',desc:'+10% velocidade e dash 25% mais rápido'},
 {id:'vamp',name:'Nanobots Vampíricos',emoji:'🧛',tier:3,req:'dmg2',desc:'Abates têm 12% de chance de curar 1 coração'},
 {id:'combo',name:'Foco Multiversal',emoji:'🔥',tier:3,req:'crit2',desc:'Combo dura o dobro e rende +50% de XP'},
 {id:'burn',name:'Plumbus Incendiário',emoji:'🧨',tier:3,req:'portal2',desc:'Granadas incendeiam inimigos (dano contínuo)'},
 {id:'special',name:'Núcleo de Caos',emoji:'⭐',tier:3,req:'speed1',desc:'Habilidade especial recarrega 40% mais rápido'},
];
const ITEMS=[
 {id:'potion',name:'Poção de Cura',emoji:'🧪',key:'3',price:45,desc:'Restaura 3 corações'},
 {id:'battery',name:'Bateria de Bolso',emoji:'🔋',key:'4',price:30,desc:'Energia cheia na hora'},
 {id:'bomb',name:'Bomba de Portal',emoji:'💣',key:'5',price:70,desc:'Explosão enorme ao redor de você'},
 {id:'aegis',name:'Égide Temporal',emoji:'🛡',key:'6',price:85,desc:'Invencível por 6 segundos'},
];
const DIFF=[{hp:.7,dmg:.6,score:.8},{hp:1,dmg:1,score:1},{hp:1.45,dmg:1.4,score:1.4},{hp:2,dmg:1.9,score:2}];
